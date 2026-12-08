/**
 * PÁGINA: GERENCIAMENTO DE CAMADAS BASE
 * 
 * Permite visualizar, baixar e atualizar camadas de dados oficiais:
 * - FUNAI: Terras Indígenas
 * - INCRA: Terras Quilombolas
 * - IPHAN: Sítios Arqueológicos
 */

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import IbgeSourceCard from "@/components/IbgeSourceCard";
import MapConnectionsPanel from "@/components/MapConnectionsPanel";
import InstitutionalSourcesCard from "@/components/InstitutionalSourcesCard";
import AneelSigaCard from "@/components/AneelSigaCard";
import FunaiOnlineSourceCard from "@/components/FunaiOnlineSourceCard";
import { Link } from "wouter";
import {
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Loader2,
  Database,
  Calendar,
} from "lucide-react";

export default function BaseLayers() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [downloading, setDownloading] = useState<string | null>(null);

  // Log de autenticação para debug
  useEffect(() => {
    console.log("[BaseLayers] Auth status:", { user, isAuthenticated, authLoading });
  }, [user, isAuthenticated, authLoading]);

  // Query para listar camadas
  const { data: layers, isLoading, refetch } = trpc.baseLayers.list.useQuery();

  // Mutations
  const downloadFunai = trpc.baseLayers.downloadFunai.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
      setDownloading(null);
    },
    onError: (error) => {
      console.error("[FUNAI] Erro na mutation:", error);
      toast.error(`Erro ao baixar FUNAI: ${error.message}`);
      setDownloading(null);
    },
  });

  const downloadIncra = trpc.baseLayers.downloadIncra.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
      setDownloading(null);
    },
    onError: (error) => {
      console.error("[INCRA] Erro na mutation:", error);
      toast.error(`Erro ao baixar INCRA: ${error.message}`);
      setDownloading(null);
    },
  });

  const downloadIphan = trpc.baseLayers.downloadIphan.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
      setDownloading(null);
    },
    onError: (error) => {
      console.error("[IPHAN] Erro na mutation:", error);
      toast.error(`Erro ao baixar IPHAN: ${error.message}`);
      setDownloading(null);
    },
  });

  const downloadRodovias = trpc.baseLayers.downloadRodovias.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetch();
      setDownloading(null);
    },
    onError: (error) => {
      console.error("[Rodovias] Erro na mutation:", error);
      toast.error(`Erro ao baixar Rodovias: ${error.message}`);
      setDownloading(null);
    },
  });

  // Handlers
  const handleDownloadFunai = () => {
    setDownloading("funai");
    downloadFunai.mutate({ forceUpdate: false });
  };

  const handleDownloadIncra = () => {
    setDownloading("incra");
    downloadIncra.mutate({ forceUpdate: false });
  };

  const handleDownloadIphan = () => {
    setDownloading("iphan");
    downloadIphan.mutate({ forceUpdate: false });
  };

  const handleDownloadRodovias = () => {
    setDownloading("osm");
    downloadRodovias.mutate({ forceUpdate: false });
  };

  const handleForceUpdate = (source: string) => {
    setDownloading(source);
    if (source === "funai") {
      downloadFunai.mutate({ forceUpdate: true });
    } else if (source === "incra") {
      downloadIncra.mutate({ forceUpdate: true });
    } else if (source === "iphan") {
      downloadIphan.mutate({ forceUpdate: true });
    } else if (source === "osm") {
      downloadRodovias.mutate({ forceUpdate: true });
    }
  };

  // Encontrar camadas existentes
  const funaiLayer = layers?.find((l) => l.source === "funai");
  const incraLayer = layers?.find((l) => l.source === "incra");
  const iphanLayer = layers?.find((l) => l.source === "iphan");
  const osmLayer = layers?.find((l) => l.source === "osm" && l.layerType === "rodovias");

  // Metadados consolidados por fonte (origem · cobertura · tipo · cache verificável).
  // Consolida o antigo bloco "Sobre as Camadas Base" dentro de cada fonte (C58).
  const SOURCE_META: Record<
    "funai" | "incra" | "iphan" | "osm",
    { origem: string; cobertura: string; tipo: string; cache: string; color: string }
  > = {
    funai: {
      origem: "FUNAI · WFS",
      cobertura: "Brasil · Terras Indígenas demarcadas",
      tipo: "Vetor · SIRGAS 2000 (EPSG:4674)",
      cache: "Cache de 7 dias",
      color: "text-green-600",
    },
    incra: {
      origem: "INCRA · Shapefile (ZIP)",
      cobertura: "Brasil · Territórios quilombolas titulados",
      tipo: "Vetor",
      cache: "Cache de 30 dias",
      color: "text-purple-600",
    },
    iphan: {
      origem: "IPHAN · SICG/WFS",
      cobertura: "Brasil · +30 mil sítios arqueológicos",
      tipo: "Vetor · SIRGAS 2000 (EPSG:4674)",
      cache: "Cache de 14 dias",
      color: "text-amber-600",
    },
    osm: {
      origem: "OpenStreetMap · Overpass API",
      cobertura: "Brasil · Rodovias federais (BR-xxx)",
      tipo: "Vetor · linhas",
      cache: "Cache de 30 dias",
      color: "text-blue-600",
    },
  };

  // Helper para formatar data
  const formatDate = (date: Date | string | null) => {
    if (!date) return "Nunca";
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper para badge de status
  const StatusBadge = ({ status, cacheState, retryAfter }: { status: string; cacheState?: string; retryAfter?: Date | string | null }) => {
    if (cacheState === "fresh") return <Badge variant="default" className="bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1" />Cache atual</Badge>;
    if (cacheState === "stale") return <Badge className="bg-amber-600"><Clock className="w-3 h-3 mr-1" />Cache antigo disponível</Badge>;
    if (cacheState === "refreshing") return <Badge className="bg-blue-500"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Atualizando cache</Badge>;
    if (cacheState === "backoff") return <Badge variant="destructive" title={retryAfter ? `Nova tentativa: ${formatDate(retryAfter)}` : undefined}><Clock className="w-3 h-3 mr-1" />Backoff ativo</Badge>;
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Completo
          </Badge>
        );
      case "downloading":
        return (
          <Badge variant="default" className="bg-blue-500">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Baixando
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Falhou
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Pendente
          </Badge>
        );
    }
  };

  // Helper para verificar se cache expirou
  const isCacheExpired = (expiresAt: Date | string | null) => {
    if (!expiresAt) return true;
    return new Date() > new Date(expiresAt);
  };

  // Cartão consolidado de fonte gerenciada (C58): origem · cobertura · tipo · erro + cache recolhível.
  type ManagedKey = "funai" | "incra" | "iphan" | "osm";
  const renderManagedCard = (
    key: ManagedKey,
    title: string,
    layer: typeof funaiLayer,
    onDownload: () => void,
    description: string,
  ) => {
    const meta = SOURCE_META[key];
    return (
      <Card key={key}>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className={`w-5 h-5 ${meta.color}`} />
                {title}
              </CardTitle>
              <CardDescription>{meta.origem}</CardDescription>
            </div>
            {layer ? (
              <StatusBadge status={layer.downloadStatus} cacheState={layer.cacheState} retryAfter={layer.retryAfter} />
            ) : (
              <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Não baixada</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Origem · cobertura · tipo — sempre visíveis, mesmo sem download (C58). */}
          <dl className="space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Cobertura</dt>
              <dd className="font-medium text-right">{meta.cobertura}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Tipo</dt>
              <dd className="font-medium text-right">{meta.tipo}</dd>
            </div>
          </dl>

          {layer ? (
            <>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Features:</span>
                  <span className="font-medium flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    {layer.featureCount?.toLocaleString() || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Último download:</span>
                  <span className="font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(layer.lastDownloadAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Cache expira:</span>
                  <span className={`font-medium ${isCacheExpired(layer.cacheExpiresAt) ? "text-orange-500" : "text-green-600"}`}>
                    {formatDate(layer.cacheExpiresAt)}
                  </span>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => handleForceUpdate(key)}
                disabled={downloading === key}
              >
                {downloading === key ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                Atualizar
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{description}</p>
              <Button className="w-full" onClick={onDownload} disabled={downloading === key}>
                {downloading === key ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Baixar Camada
              </Button>
            </>
          )}

          {/* Diagnóstico de cache acessível dentro da própria fonte (C58). */}
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">Diagnóstico e cache</summary>
            <p className="mt-1">{meta.cache}. Armazenada em S3 e disponível para projetos e mapas técnicos.</p>
            {layer?.downloadStatus === "failed" && (
              <p className="mt-1 text-destructive">Último download falhou. Use “Atualizar” para tentar novamente.</p>
            )}
          </details>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Gestão e Conexões</h1>
          <p className="text-muted-foreground">
            Gerencie fontes de dados geoespaciais e consulte as bases oficiais.
          </p>
        </div>
        <Link href="/base-layers/viewer">
          <Button>
            <MapPin className="w-4 h-4 mr-2" />
            Visualizar no Mapa
          </Button>
        </Link>
      </div>

      <section className="space-y-6" aria-label="Catálogo de fontes">
        <div>
          <h2 className="text-xl font-semibold">Catálogo de fontes</h2>
          <p className="text-sm text-muted-foreground">
            Fontes cadastradas e bases oficiais num só catálogo. Cada fonte traz origem, cobertura,
            tipo e diagnóstico verificável; nada é importado automaticamente.
          </p>
        </div>

        <MapConnectionsPanel />

        <div className="space-y-4">
          <h3 className="text-base font-semibold">Bases oficiais</h3>
          <div className="space-y-6">
            <IbgeSourceCard />
            <InstitutionalSourcesCard />
            <AneelSigaCard />
            <FunaiOnlineSourceCard />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-base font-semibold">Camadas gerenciadas</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {renderManagedCard("funai", "Terras Indígenas", funaiLayer, handleDownloadFunai, "Terras indígenas demarcadas pela FUNAI via WFS. Dados em SIRGAS 2000 (EPSG:4674).")}
            {renderManagedCard("incra", "Terras Quilombolas", incraLayer, handleDownloadIncra, "Territórios quilombolas titulados pelo INCRA. Shapefile compactado (ZIP).")}
            {renderManagedCard("iphan", "Sítios Arqueológicos", iphanLayer, handleDownloadIphan, "Sítios arqueológicos cadastrados no SICG/IPHAN. Mais de 30 mil sítios em todo o Brasil.")}
            {renderManagedCard("osm", "Rodovias Federais", osmLayer, handleDownloadRodovias, "Rodovias federais (BR-xxx) do Brasil via OpenStreetMap. Dados atualizados pela comunidade OSM.")}
          </div>
        </div>
      </section>
    </div>
  );
}
