/**
 * Router tRPC da integração com o SharePoint ATENA (acervo do Coletor IPHAN).
 *
 * Parte 1 do objetivo: navegar as pastas (coleção -> processo -> Georreferenciados),
 * escolher um arquivo geoespacial e abri-lo no mapa. O download e a conversão para
 * GeoJSON acontecem no servidor (reutilizando `processGeospatialFile`), de modo que
 * a credencial/certificado nunca chega ao navegador.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import {
  isSharePointConfigured,
  listRoot,
  listFolder,
  listCollectionGeo,
  listProcessGeo,
  downloadItem,
  type SharePointItem,
} from "./sharepoint/graph";
import { processGeospatialFile } from "./fileProcessing";

// Teto de tamanho para abrir no mapa (evita travar o navegador com arquivos enormes).
const MAX_OPEN_BYTES = 60 * 1024 * 1024; // 60 MB

function ensureConfigured() {
  if (!isSharePointConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message:
        "Integração SharePoint não configurada no servidor. Defina SHAREPOINT_CERT_PATH e SHAREPOINT_KEY_PATH (ou as variáveis _PEM) no .env.",
    });
  }
}

function wrapGraphError(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  throw new TRPCError({ code: "BAD_GATEWAY", message: `SharePoint: ${message}` });
}

export const sharepointRouter = router({
  /** Disponibilidade da integração (para a UI decidir se mostra o painel). */
  status: protectedProcedure.query(() => ({ configured: isSharePointConfigured() })),

  /** Lista a raiz de navegação (coleções). */
  root: protectedProcedure.query(async () => {
    ensureConfigured();
    try {
      return await listRoot();
    } catch (error) {
      wrapGraphError(error);
    }
  }),

  /** Lista o conteúdo de uma pasta pelo id do item. */
  list: protectedProcedure
    .input(z.object({ driveId: z.string().min(1), itemId: z.string().min(1) }))
    .query(async ({ input }) => {
      ensureConfigured();
      try {
        return await listFolder(input.driveId, input.itemId);
      } catch (error) {
        wrapGraphError(error);
      }
    }),

  /**
   * Modo "Só georreferenciados": varre uma pasta (ex.: uma coleção) e devolve uma
   * lista PLANA só com os arquivos geo das subpastas "Georreferenciados", sem o
   * usuário precisar navegar processo por processo. Resultado cacheado no servidor.
   */
  geoInFolder: protectedProcedure
    .input(z.object({ driveId: z.string().min(1), itemId: z.string().min(1) }))
    .query(async ({ input }) => {
      ensureConfigured();
      try {
        return await listCollectionGeo(input.driveId, input.itemId);
      } catch (error) {
        wrapGraphError(error);
      }
    }),

  /**
   * Geo de UM processo: fluxo Acervo > coleção > processo > arquivos
   * georreferenciados daquele processo (varre só a subpasta "Georreferenciados"
   * do processo). Resultado cacheado no servidor.
   */
  processGeo: protectedProcedure
    .input(z.object({ driveId: z.string().min(1), itemId: z.string().min(1) }))
    .query(async ({ input }) => {
      ensureConfigured();
      try {
        return await listProcessGeo(input.driveId, input.itemId);
      } catch (error) {
        wrapGraphError(error);
      }
    }),

  /** Baixa um arquivo geoespacial e devolve o GeoJSON pronto para o mapa. */
  open: protectedProcedure
    .input(
      z.object({
        driveId: z.string().min(1),
        itemId: z.string().min(1),
        name: z.string().min(1),
        size: z.number().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      ensureConfigured();

      if (input.size !== undefined && input.size > MAX_OPEN_BYTES) {
        throw new TRPCError({
          code: "PAYLOAD_TOO_LARGE",
          message: `Arquivo grande demais para abrir no mapa (${(input.size / 1048576).toFixed(1)} MB; limite ${(MAX_OPEN_BYTES / 1048576).toFixed(0)} MB).`,
        });
      }

      let buffer: Buffer;
      try {
        buffer = await downloadItem(input.driveId, input.itemId);
      } catch (error) {
        wrapGraphError(error);
      }

      if (buffer.length > MAX_OPEN_BYTES) {
        throw new TRPCError({
          code: "PAYLOAD_TOO_LARGE",
          message: `Arquivo grande demais para abrir no mapa (${(buffer.length / 1048576).toFixed(1)} MB).`,
        });
      }

      let result;
      try {
        result = await processGeospatialFile(buffer, input.name);
      } catch (error) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: `Não foi possível ler o arquivo "${input.name}": ${(error as Error).message}`,
        });
      }

      if (!result.isGeospatial && !result.layerData) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: `"${input.name}" não é um formato geoespacial suportado (use KML, KMZ, GeoJSON ou Shapefile .zip).`,
        });
      }

      return {
        name: input.name,
        geojson: result.layerData,
        bounds: result.bounds ?? null,
        crs: result.crs ?? null,
        featureCount: result.featureCount ?? 0,
      };
    }),
});

export type SharePointItemDTO = SharePointItem;
