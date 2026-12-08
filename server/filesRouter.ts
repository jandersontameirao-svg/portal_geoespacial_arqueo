import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { processGeospatialFile, validateFileSize, validateZipFile } from "./fileProcessing";
import { invokeLLM } from "./_core/llm";
import AdmZip from "adm-zip";
import { ensureFileSafe } from "./virusScanner";
import { notifyUploadComplete, notifyUploadError } from "./notificationHelper";
import { createImportedVectorLayer } from "./vectorLayerPromotion";
import { buildInitialFileVersion } from "./fileVersioning";
import { getFileTypesForCategory } from "../shared/fileTypeCategories";
import { exportVectorFile, VectorExportError } from "./vectorExportService";

// ============================================================================
// HELPER: Verificar acesso ao projeto
// ============================================================================

async function checkProjectAccess(projectId: number, userId: number, userRole: string) {
  if (userRole === "admin") {
    return true; // Admin tem acesso a tudo
  }

  const isMember = await db.isUserProjectMember(projectId, userId);
  if (!isMember) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Você não tem acesso a este projeto",
    });
  }

  return true;
}

// ============================================================================
// HELPER: Editor ou Admin Procedure
// ============================================================================

const editorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin" && ctx.user.role !== "editor") {
    throw new TRPCError({ 
      code: "FORBIDDEN", 
      message: "Acesso restrito a editores e administradores" 
    });
  }
  return next({ ctx });
});

// ============================================================================
// FILES ROUTER
// ============================================================================

export const filesRouter = router({
  // Upload de arquivo
  upload: editorProcedure
    .input(z.object({
      projectId: z.number(),
      filename: z.string(),
      mimeType: z.string(),
      size: z.number(),
      fileData: z.string(), // Base64 encoded
      category: z.enum(["geospatial", "document", "image", "other"]),
      description: z.string().min(10, "Descrição deve ter pelo menos 10 caracteres"),
      tags: z.array(z.string()).min(1, "Pelo menos uma tag é obrigatória").optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verificar acesso ao projeto
      await checkProjectAccess(input.projectId, ctx.user.id, ctx.user.role);

      // Validar tamanho (100MB max)
      const MAX_SIZE = 100 * 1024 * 1024; // 100MB
      if (input.size > MAX_SIZE) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Arquivo muito grande. Tamanho máximo: 100MB",
        });
      }

      // Validar tipo MIME
      const allowedMimeTypes = [
        // Geoespacial
        "application/vnd.google-earth.kml+xml",
        "application/vnd.google-earth.kmz",
        "application/zip", // Para shapefiles
        "application/x-zip-compressed",
        "application/geo+json",
        "application/json",
        // Documentos
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        // Imagens
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/tiff",
      ];

      if (!allowedMimeTypes.includes(input.mimeType)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Tipo de arquivo não permitido",
        });
      }

      // Gerar chave única para o arquivo
      const fileKey = `projects/${input.projectId}/files/${nanoid()}-${input.filename}`;

      // Converter base64 para buffer
      const fileBuffer = Buffer.from(input.fileData, "base64");

      // Scanner antivírus
      const scanResult = await ensureFileSafe(fileBuffer, input.filename);
      if (!scanResult.safe) {
        // Log de auditoria para arquivo malicioso
        await db.createAuditLog({
          userId: ctx.user.id,
          userEmail: ctx.user.email || null,
          userName: ctx.user.name || null,
          action: "file.malware_detected",
          entityType: "file",
          entityId: 0,
          projectId: input.projectId,
          details: {
            filename: input.filename,
            threats: scanResult.result.threats,
            fileHash: scanResult.result.fileHash,
          },
          ipAddress: ctx.req.ip || null,
          userAgent: ctx.req.headers?.["user-agent"] || null,
        });

        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Arquivo rejeitado por segurança: ${scanResult.result.threats.join(", ")}`,
        });
      }

      // Validar tamanho do arquivo
      if (!validateFileSize(fileBuffer.length)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Arquivo muito grande após descompressão",
        });
      }

      // Validar ZIP (proteção contra zip bomb)
      if (input.mimeType === "application/zip" || input.mimeType === "application/x-zip-compressed") {
        const isValidZip = await validateZipFile(fileBuffer);
        if (!isValidZip) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Arquivo ZIP inválido ou potencialmente perigoso",
          });
        }
      }

      // Determinar fileType baseado no mimeType
      let fileType: "kml" | "kmz" | "shp" | "geojson" | "pdf" | "docx" | "xlsx" | "image" | "other" = "other";
      if (input.mimeType === "application/vnd.google-earth.kml+xml") fileType = "kml";
      else if (input.mimeType === "application/vnd.google-earth.kmz") fileType = "kmz";
      else if (input.mimeType === "application/zip" || input.mimeType === "application/x-zip-compressed") fileType = "shp";
      else if (input.mimeType === "application/geo+json" || input.mimeType === "application/json") fileType = "geojson";
      else if (input.mimeType === "application/pdf") fileType = "pdf";
      else if (input.mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") fileType = "docx";
      else if (input.mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") fileType = "xlsx";
      else if (input.mimeType.startsWith("image/")) fileType = "image";

      // Processar arquivo geoespacial se aplicável
      let processingResult = null;
      let validationResult = null;
      if (input.category === "geospatial") {
        try {
          processingResult = await processGeospatialFile(fileBuffer, input.filename);
          
          // Validar com IA para arquivos KML/KMZ
          if (fileType === "kml" || fileType === "kmz") {
            let contentToValidate = fileBuffer.toString("utf8");
            let fileTypeToValidate = fileType;
            
            // Se for KMZ, extrair KML interno
            if (fileType === "kmz") {
              try {
                const zip = new AdmZip(fileBuffer);
                const zipEntries = zip.getEntries();
                const kmlEntry = zipEntries.find(
                  (entry) => entry.entryName.toLowerCase().endsWith(".kml")
                );
                
                if (kmlEntry) {
                  contentToValidate = kmlEntry.getData().toString("utf8");
                  fileTypeToValidate = "kml";
                }
              } catch (error: any) {
                console.error("Erro ao extrair KML do KMZ:", error);
              }
            }
            
            // Validar com IA
            validationResult = await validateGisFileWithAI(fileTypeToValidate, contentToValidate);
          }
        } catch (error: any) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Erro ao processar arquivo geoespacial: ${error.message}`,
          });
        }
      }

      // Upload para S3
      const { url } = await storagePut(fileKey, fileBuffer, input.mimeType);

      // Salvar metadados no banco (incluindo dados geoespaciais se existirem)
      const fileId = await db.createFileAndGetId({
        projectId: input.projectId,
        name: input.filename,
        originalName: input.filename,
        fileType,
        mimeType: input.mimeType,
        fileSize: input.size,
        s3Key: fileKey,
        s3Url: url,
        isGeospatial: processingResult?.isGeospatial || input.category === "geospatial",
        crs: processingResult?.crs || null,
        bounds: processingResult?.bounds || null,
        metadata: {
          ...(input.description ? { description: input.description } : {}),
          ...(processingResult?.metadata || {}),
          featureCount: processingResult?.featureCount,
          ...(validationResult ? { validation: validationResult } : {}),
        },
        uploadedBy: ctx.user.id,
      });

      // Recuperar o arquivo criado pelo ID retornado na mesma persistência.
      const file = await db.getFileById(fileId);

      if (!file) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao criar arquivo",
        });
      }

      const versionId = await db.createFileVersion(buildInitialFileVersion({
        fileId: file.id,
        s3Key: file.s3Key,
        s3Url: file.s3Url,
        fileSize: file.fileSize,
        mimeType: file.mimeType,
        sha256: scanResult.result.fileHash,
        uploadedBy: ctx.user.id,
        originalName: file.originalName,
        fileType: file.fileType,
        source: "upload",
      }));

      // Vetores processáveis viram camada do projeto, mas começam desativados.
      // O arquivo original continua preservado e a ativação é escolhida na interface.
      const promotedLayer = processingResult
        ? createImportedVectorLayer({ file, processing: processingResult, createdBy: ctx.user.id })
        : null;
      const layerId = promotedLayer ? await db.createLayer(promotedLayer) : null;

      // Log de auditoria
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.upload",
        entityType: "file",
        entityId: file.id,
        projectId: input.projectId,
        details: {
          filename: input.filename,
          size: input.size,
          fileType,
          layerId,
          versionId,
          sha256: scanResult.result.fileHash,
        },
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });

      if (layerId) {
        await db.createAuditLog({
          userId: ctx.user.id,
          userEmail: ctx.user.email || null,
          userName: ctx.user.name || null,
          action: "file.vector_layer.created",
          entityType: "layer",
          entityId: layerId,
          projectId: input.projectId,
          details: { fileId: file.id, filename: file.name, initialVisibility: false },
          ipAddress: ctx.req.ip || null,
          userAgent: ctx.req.headers?.["user-agent"] || null,
        });
      }

      // Notificar usuário sobre upload concluído
      await notifyUploadComplete(ctx.user.id, input.filename, input.projectId);

      return {
        success: true,
        file,
        layerId,
        version: 1,
      };
    }),

  // Listar todos os arquivos acessíveis pelo usuário
  listAll: protectedProcedure
    .input(z.object({
      category: z.enum(["geospatial", "document", "image", "other", "all"]).optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const category = input?.category || "all";
      const search = input?.search || "";
      const limit = input?.limit || 50;
      const offset = input?.offset || 0;

      // Admin vê todos os arquivos, outros usuários veem apenas dos projetos que participam
      const files = await db.getAllFilesForUser(ctx.user.id, ctx.user.role, {
        category: category === "all" ? undefined : category,
        search,
        limit,
        offset,
      });

      return files;
    }),

  // Listar arquivos do projeto
  list: protectedProcedure
    .input(z.object({
      projectId: z.number(),
      category: z.enum(["geospatial", "document", "image", "other", "all"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      // Verificar acesso ao projeto
      await checkProjectAccess(input.projectId, ctx.user.id, ctx.user.role);

      let files = await db.getFilesByProject(input.projectId);

      // Filtrar por categoria se especificado
      if (input.category && input.category !== "all") {
        const types = getFileTypesForCategory(input.category);
        files = files.filter(f => types.includes(f.fileType));
      }

      return files;
    }),

  // Obter detalhes de um arquivo
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const file = await db.getFileById(input.id);

      if (!file) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Arquivo não encontrado",
        });
      }

      // Verificar acesso ao projeto
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);

      // Log de auditoria
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.view",
        entityType: "file",
        entityId: file.id,
        projectId: file.projectId,
        details: { filename: file.name },
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });

      return file;
    }),

  versions: protectedProcedure
    .input(z.object({ fileId: z.number() }))
    .query(async ({ ctx, input }) => {
      const file = await db.getFileById(input.fileId);
      if (!file) throw new TRPCError({ code: "NOT_FOUND", message: "Arquivo não encontrado" });
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);
      return db.getFileVersions(file.id);
    }),

  downloadVersion: protectedProcedure
    .input(z.object({ fileId: z.number(), version: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const file = await db.getFileById(input.fileId);
      if (!file) throw new TRPCError({ code: "NOT_FOUND", message: "Arquivo não encontrado" });
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);
      const version = (await db.getFileVersions(file.id)).find((item) => item.version === input.version);
      if (!version) throw new TRPCError({ code: "NOT_FOUND", message: "Versão não encontrada" });
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.version.download",
        entityType: "file_version",
        entityId: version.id,
        projectId: file.projectId,
        details: { fileId: file.id, version: version.version, sha256: version.sha256 || null },
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });
      return { url: version.s3Url, filename: `${file.name}.v${version.version}`, mimeType: version.mimeType || file.mimeType, sha256: version.sha256 || null };
    }),

  // Download de arquivo (retorna URL pré-assinada)
  download: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const file = await db.getFileById(input.id);

      if (!file) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Arquivo não encontrado",
        });
      }

      // Verificar acesso ao projeto
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);

      // Log de auditoria
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.download",
        entityType: "file",
        entityId: file.id,
        projectId: file.projectId,
        details: { filename: file.name },
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });

      // Retornar URL do arquivo (já é pública no S3)
      return {
        url: file.s3Url,
        filename: file.name,
        mimeType: file.mimeType,
      };
    }),

  // C10 — converte um arquivo vetorial autorizado (KML/KMZ/GeoJSON/Shapefile)
  // para outro formato via GDAL, preservando atributos e CRS. O original segue
  // disponível pelo download normal.
  exportAs: protectedProcedure
    .input(z.object({ id: z.number(), format: z.enum(["geojson", "kml", "gpx", "shp"]) }))
    .mutation(async ({ ctx, input }) => {
      const file = await db.getFileById(input.id);
      if (!file) throw new TRPCError({ code: "NOT_FOUND", message: "Arquivo não encontrado" });
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);
      if (!["kml", "kmz", "geojson", "shp"].includes(file.fileType)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Conversão disponível apenas para arquivos vetoriais (KML, KMZ, GeoJSON, Shapefile)." });
      }
      let bytes: Buffer;
      try {
        const response = await fetch(file.s3Url);
        if (!response.ok) throw new Error("HTTP " + response.status);
        bytes = Buffer.from(await response.arrayBuffer());
      } catch {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Não foi possível ler o arquivo original para conversão." });
      }
      try {
        const result = await exportVectorFile(file.name, bytes, file.fileType, input.format);
        await db.createAuditLog({
          userId: ctx.user.id,
          userEmail: ctx.user.email || null,
          userName: ctx.user.name || null,
          action: "file.export",
          entityType: "file",
          entityId: file.id,
          projectId: file.projectId,
          details: { filename: file.name, format: input.format },
          ipAddress: ctx.req.ip || null,
          userAgent: ctx.req.headers?.["user-agent"] || null,
        });
        return { filename: result.name, mimeType: result.type, base64: result.body.toString("base64") };
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof VectorExportError ? error.message : "Não foi possível converter o arquivo.",
        });
      }
    }),

  // Excluir arquivo (soft delete)
  delete: editorProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const file = await db.getFileById(input.id);

      if (!file) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Arquivo não encontrado",
        });
      }

      // Verificar acesso ao projeto
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);

      // Soft delete
      await db.deleteFile(input.id);

      // Log de auditoria
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.delete",
        entityType: "file",
        entityId: file.id,
        projectId: file.projectId,
        details: { filename: file.name },
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });

      return { success: true };
    }),

  // Atualizar metadados do arquivo
  update: editorProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, name, description } = input;

      const file = await db.getFileById(id);

      if (!file) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Arquivo não encontrado",
        });
      }

      // Verificar acesso ao projeto
      await checkProjectAccess(file.projectId, ctx.user.id, ctx.user.role);

      // Atualizar
      const updateData: any = {};
      if (name) updateData.name = name;
      if (description) {
        updateData.metadata = { ...file.metadata, description };
      }

      await db.updateFile(id, updateData);

      // Log de auditoria
      await db.createAuditLog({
        userId: ctx.user.id,
        userEmail: ctx.user.email || null,
        userName: ctx.user.name || null,
        action: "file.update",
        entityType: "file",
        entityId: file.id,
        projectId: file.projectId,
        details: updateData,
        ipAddress: ctx.req.ip || null,
        userAgent: ctx.req.headers?.["user-agent"] || null,
      });

      return { success: true };
    }),
});

// ============================================================================
// FUNÇÃO AUXILIAR: Validar arquivo GIS com IA
// ============================================================================

async function validateGisFileWithAI(
  fileType: string,
  fileContent: string
): Promise<{
  isValid: boolean;
  errors?: string[];
  warnings?: string[];
  metadata?: {
    crs?: string;
    bounds?: number[];
    featureCount?: number;
    geometryTypes?: string[];
    attributes?: string[];
  };
}> {
  try {
    // Truncar conteúdo se muito grande (máximo 50KB para análise)
    const maxLength = 50000;
    const truncatedContent =
      fileContent.length > maxLength
        ? fileContent.substring(0, maxLength) + "\n... (truncated)"
        : fileContent;

    const prompt = `Você é um especialista em dados geoespaciais brasileiros. Analise o seguinte arquivo ${fileType.toUpperCase()} e forneça:

1. VALIDAÇÃO DE ESTRUTURA:
   - Formato XML válido (para KML)
   - Estrutura hierárquica correta (Document, Folder, Placemark)
   - Namespaces corretos

2. VALIDAÇÃO DE GEOMETRIAS:
   - Tipos de geometria presentes (Point, LineString, Polygon, MultiGeometry)
   - Coordenadas no formato correto (longitude, latitude, altitude)
   - Geometrias auto-intersectantes ou inválidas
   - Coordenadas dentro do Brasil (-74° a -28° longitude, -34° a 6° latitude)

3. VALIDAÇÃO DE DADOS:
   - Sistema de coordenadas (CRS) - padrão é EPSG:4326 (WGS84)
   - Presença de atributos/campos nos Placemarks
   - Dados de elevação (3D) se houver
   - Timestamps ou animações temporais

4. AVISOS E SUGESTÕES:
   - Coordenadas suspeitas (muito longe do Brasil)
   - Geometrias muito complexas (muitos pontos)
   - Falta de atributos descritivos
   - Estilos ou ícones personalizados

Conteúdo do arquivo:
\`\`\`
${truncatedContent}
\`\`\`

Responda APENAS com um objeto JSON no seguinte formato:
{
  "isValid": boolean,
  "errors": ["erro1", "erro2"],
  "warnings": ["aviso1", "aviso2"],
  "metadata": {
    "crs": "EPSG:4326",
    "bounds": [minLon, minLat, maxLon, maxLat],
    "featureCount": number,
    "geometryTypes": ["Point", "LineString"],
    "attributes": ["campo1", "campo2"]
  }
}`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em análise de dados geoespaciais. Responda APENAS com JSON válido, sem texto adicional.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "gis_validation",
          strict: true,
          schema: {
            type: "object",
            properties: {
              isValid: { type: "boolean" },
              errors: {
                type: "array",
                items: { type: "string" },
              },
              warnings: {
                type: "array",
                items: { type: "string" },
              },
              metadata: {
                type: "object",
                properties: {
                  crs: { type: "string" },
                  bounds: {
                    type: "array",
                    items: { type: "number" },
                  },
                  featureCount: { type: "number" },
                  geometryTypes: {
                    type: "array",
                    items: { type: "string" },
                  },
                  attributes: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: [],
                additionalProperties: false,
              },
            },
            required: ["isValid"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : "{}");
    return result;
  } catch (error: any) {
    console.error("Error validating GIS file with AI:", error);
    return {
      isValid: false,
      errors: [`Erro ao validar arquivo: ${error.message}`],
    };
  }
}
