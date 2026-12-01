/**
 * PÁGINA: ACERVO SHAREPOINT (Coletor IPHAN) — Parte 1 da integração.
 *
 * Navega as pastas do SharePoint ATENA onde o Coletor deposita os documentos
 * (coleção -> processo -> Georreferenciados), e, ao escolher um arquivo
 * geoespacial (KML, KMZ, GeoJSON ou Shapefile .zip), abre-o direto no mapa.
 *
 * Todo o acesso ao SharePoint é feito no servidor (certificado app-only);
 * o navegador só recebe o GeoJSON já convertido.
 */
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import type { LatLngBoundsExpression } from "leaflet";
import type { GeoJsonObject } from "geojson";
import { trpc } from "@/lib/trpc";
import { DEFAULT_BASEMAP } from "@/lib/basemaps";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Folder,
  FileText,
  MapPin,
  ChevronRight,
  Home,
  Loader2,
  CloudDownload,
  AlertTriangle,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

interface Crumb {
  id: string;
  name: string;
}

interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface OpenedLayer {
  name: string;
  geojson: unknown;
  bounds: Bounds | null;
  featureCount: number;
  crs: string | null;
}

/** Ajusta o enquadramento do mapa quando um novo arquivo é aberto. */
function FitBounds({ bounds }: { bounds: Bounds | null }) {
  const map = useMap();
  useEffect(() => {
    if (!bounds) return;
    const latLng: LatLngBoundsExpression = [
      [bounds.south, bounds.west],
      [bounds.north, bounds.east],
    ];
    try {
      map.fitBounds(latLng, { padding: [24, 24], maxZoom: 18 });
    } catch {
      /* bounds inválido — ignora */
    }
  }, [bounds, map]);
  return null;
}

export default function SharePointImport() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [opened, setOpened] = useState<OpenedLayer | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  // Modo "Só georreferenciados": pasta-alvo cuja varredura plana está sendo exibida.
  const [geoTarget, setGeoTarget] = useState<{ id: string; name: string } | null>(null);

  const statusQuery = trpc.sharepoint.status.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const configured = statusQuery.data?.configured ?? false;

  const rootQuery = trpc.sharepoint.root.useQuery(undefined, {
    enabled: isAuthenticated && configured,
  });
  const driveId = rootQuery.data?.driveId;
  const currentFolder = crumbs[crumbs.length - 1];

  const listQuery = trpc.sharepoint.list.useQuery(
    { driveId: driveId ?? "", itemId: currentFolder?.id ?? "" },
    { enabled: Boolean(driveId) && Boolean(currentFolder) },
  );

  const atRoot = crumbs.length === 0;
  const activeQuery = atRoot ? rootQuery : listQuery;
  const items = activeQuery.data?.items ?? [];

  // Varredura "só georreferenciados" da pasta-alvo (quando o modo está ativo).
  const geoQuery = trpc.sharepoint.geoInFolder.useQuery(
    { driveId: driveId ?? "", itemId: geoTarget?.id ?? "" },
    { enabled: Boolean(driveId) && Boolean(geoTarget) },
  );
  const geoFiles = geoQuery.data ?? [];

  const openMutation = trpc.sharepoint.open.useMutation({
    onSuccess: (data) => {
      setOpened(data as OpenedLayer);
      if ((data.featureCount ?? 0) === 0) {
        toast.warning(`"${data.name}" aberto, mas sem feições legíveis.`);
      } else {
        toast.success(`"${data.name}" aberto no mapa (${data.featureCount} feições).`);
      }
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => setOpeningId(null),
  });

  function enterFolder(item: { id: string; name: string }) {
    setGeoTarget(null);
    setCrumbs((prev) => [...prev, { id: item.id, name: item.name }]);
  }

  function goToCrumb(index: number) {
    // index === -1 => raiz
    setGeoTarget(null);
    setCrumbs((prev) => prev.slice(0, index + 1));
  }

  function openFile(item: { id: string; name: string; size: number }) {
    if (!driveId) return;
    setOpeningId(item.id);
    openMutation.mutate({ driveId, itemId: item.id, name: item.name, size: item.size });
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Carregando…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>Acesso restrito</CardTitle>
            <CardDescription>Entre para acessar o acervo do SharePoint.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] p-4 md:p-6">
      <div className="mb-4 flex items-center gap-3">
        <CloudDownload className="h-7 w-7 text-sky-500" />
        <div>
          <h1 className="text-xl font-semibold">Acervo SharePoint — Coletor IPHAN</h1>
          <p className="text-sm text-slate-500">
            Navegue as coleções e abra arquivos georreferenciados direto no mapa.
          </p>
        </div>
      </div>

      {!configured && !statusQuery.isLoading && (
        <Card className="mb-4 border-amber-300">
          <CardContent className="flex items-start gap-3 py-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-500" />
            <div className="text-sm">
              <p className="font-medium">Integração ainda não configurada no servidor.</p>
              <p className="text-slate-500">
                Defina <code>SHAREPOINT_CERT_PATH</code> e <code>SHAREPOINT_KEY_PATH</code> no
                <code> .env</code> do Geoportal (certificado app-only) e reinicie o serviço.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(320px,420px)_1fr]">
        {/* Painel de navegação */}
        <Card className="flex max-h-[72vh] flex-col">
          <CardHeader className="pb-2">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1 text-sm">
              <button
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => goToCrumb(-1)}
              >
                <Home className="h-3.5 w-3.5" /> Coleções
              </button>
              {crumbs.map((c, i) => (
                <span key={c.id} className="inline-flex items-center gap-1">
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <button
                    className="rounded px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    onClick={() => goToCrumb(i)}
                  >
                    {c.name}
                  </button>
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            {geoTarget && (
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Button size="sm" variant="ghost" className="gap-1 px-2" onClick={() => setGeoTarget(null)}>
                    <ChevronRight className="h-4 w-4 rotate-180" /> Voltar
                  </Button>
                  <span className="truncate text-sm font-medium" title={geoTarget.name}>
                    <MapPin className="mr-1 inline h-4 w-4 text-sky-500" />
                    Georreferenciados · {geoTarget.name}
                  </span>
                </div>
                {geoQuery.isLoading && (
                  <div className="flex items-center gap-2 py-6 text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" /> Varrendo os processos…
                  </div>
                )}
                {geoQuery.isError && (
                  <div className="py-6 text-sm text-red-600">
                    Erro: {(geoQuery.error as { message?: string })?.message}
                  </div>
                )}
                {!geoQuery.isLoading && !geoQuery.isError && geoFiles.length === 0 && (
                  <div className="py-6 text-sm text-slate-500">
                    Nenhum arquivo georreferenciado encontrado nesta pasta.
                  </div>
                )}
                {!geoQuery.isLoading && geoFiles.length > 0 && (
                  <div className="mb-2 text-xs text-slate-400">
                    {geoFiles.length} arquivo(s) geo encontrado(s).
                  </div>
                )}
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {geoFiles.map((g) => (
                    <li key={g.id} className="flex items-center gap-2 py-2">
                      <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm" title={g.name}>
                          {g.name}
                        </div>
                        <div className="truncate text-xs text-slate-400" title={g.processName}>
                          {g.processName}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0"
                        disabled={openingId === g.id}
                        onClick={() => openFile(g)}
                      >
                        {openingId === g.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Abrir no mapa"
                        )}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!geoTarget && configured && activeQuery.isLoading && (
              <div className="flex items-center gap-2 py-6 text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Listando…
              </div>
            )}
            {!geoTarget && configured && activeQuery.isError && (
              <div className="py-6 text-sm text-red-600">
                Erro ao listar: {(activeQuery.error as { message?: string })?.message}
              </div>
            )}
            {!geoTarget && configured && !activeQuery.isLoading && items.length === 0 && (
              <div className="py-6 text-sm text-slate-500">Pasta vazia.</div>
            )}
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {!geoTarget && items.map((item) => (
                <li key={item.id}>
                  {item.isFolder ? (
                    <div className="flex items-center gap-1 py-1">
                      <button
                        className="flex flex-1 items-center gap-2 rounded px-1 py-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        onClick={() => enterFolder(item)}
                      >
                        <Folder className="h-4 w-4 shrink-0 text-amber-500" />
                        <span className="flex-1 truncate">{item.name}</span>
                        {item.childCount > 0 && (
                          <Badge variant="secondary" className="shrink-0">
                            {item.childCount}
                          </Badge>
                        )}
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="shrink-0 gap-1 px-2 text-sky-600"
                        title={`Listar só os georreferenciados de "${item.name}" (sem navegar pasta por pasta)`}
                        onClick={() => setGeoTarget({ id: item.id, name: item.name })}
                      >
                        <MapPin className="h-4 w-4" />
                        <span className="hidden sm:inline">Só geo</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 py-2">
                      {item.isGeo ? (
                        <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span
                        className={`flex-1 truncate ${item.isGeo ? "" : "text-slate-400"}`}
                        title={item.name}
                      >
                        {item.name}
                      </span>
                      {item.isGeo ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={openingId === item.id}
                          onClick={() => openFile(item)}
                        >
                          {openingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            "Abrir no mapa"
                          )}
                        </Button>
                      ) : (
                        <Badge variant="outline" className="shrink-0 text-slate-400">
                          não-geo
                        </Badge>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Mapa */}
        <Card className="overflow-hidden">
          <div className="relative h-[72vh] w-full">
            <MapContainer
              center={[-14.235, -51.925]}
              zoom={4}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution={DEFAULT_BASEMAP.attribution}
                url={DEFAULT_BASEMAP.url!}
                crossOrigin={DEFAULT_BASEMAP.crossOrigin}
                minNativeZoom={DEFAULT_BASEMAP.minZoom}
                maxNativeZoom={DEFAULT_BASEMAP.maxZoom}
              />
              {opened?.geojson ? (
                <>
                  <GeoJSON
                    key={`${opened.name}-${opened.featureCount}`}
                    data={opened.geojson as GeoJsonObject}
                    style={{ color: "#0284c7", weight: 2, fillOpacity: 0.2 }}
                    onEachFeature={(feature, layer) => {
                      const props = (feature.properties ?? {}) as Record<string, unknown>;
                      const entries = Object.entries(props).slice(0, 12);
                      if (entries.length) {
                        const html = entries
                          .map(([k, v]) => `<b>${k}:</b> ${String(v)}`)
                          .join("<br/>");
                        layer.bindPopup(html);
                      }
                    }}
                  />
                  <FitBounds bounds={opened.bounds} />
                </>
              ) : null}
            </MapContainer>

            {opened && (
              <div className="pointer-events-none absolute left-3 top-3 z-[1000] rounded-md bg-white/90 px-3 py-2 text-xs shadow dark:bg-slate-900/90">
                <div className="font-medium">{opened.name}</div>
                <div className="text-slate-500">
                  {opened.featureCount} feições{opened.crs ? ` · ${opened.crs}` : ""}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
