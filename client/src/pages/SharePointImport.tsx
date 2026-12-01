/**
 * PÁGINA: ACERVO SHAREPOINT (Coletor IPHAN).
 *
 * Navega as pastas do SharePoint ATENA onde o Coletor deposita os documentos
 * (coleção -> processo -> Georreferenciados). Ao escolher um arquivo geoespacial
 * (KML, KMZ, GeoJSON ou Shapefile .zip), ele é convertido no servidor e aberto
 * no MAPA PRINCIPAL do Geoportal (Início), com todas as ferramentas.
 *
 * Todo o acesso ao SharePoint é feito no servidor (certificado app-only);
 * o navegador só recebe o GeoJSON já convertido.
 */
import { useState } from "react";
import { useLocation } from "wouter";
import type { GeoJsonObject } from "geojson";
import { trpc } from "@/lib/trpc";
import { addExternalLayer } from "@/lib/externalMapLayers";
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
  Layers,
  X,
} from "lucide-react";

/** Arquivo selecionável para abrir no mapa. */
interface GeoPick {
  id: string;
  name: string;
  size: number;
}

interface Crumb {
  id: string;
  name: string;
}

export default function SharePointImport() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  // Seleção múltipla: arquivos marcados para abrir juntos (sobreposição de malhas).
  const [selected, setSelected] = useState<Record<string, GeoPick>>({});
  // Progresso da abertura em lote.
  const [batch, setBatch] = useState<{ done: number; total: number } | null>(null);
  // Modo "só georreferenciados": pasta-alvo cuja varredura plana está sendo exibida.
  // mode "collection" = varre toda a coleção; "process" = só os geo daquele processo.
  const [geoTarget, setGeoTarget] = useState<
    { id: string; name: string; mode: "collection" | "process" } | null
  >(null);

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
  // Coleção inteira (geoInFolder) OU um único processo (processGeo).
  const geoCollectionQuery = trpc.sharepoint.geoInFolder.useQuery(
    { driveId: driveId ?? "", itemId: geoTarget?.id ?? "" },
    { enabled: Boolean(driveId) && geoTarget?.mode === "collection" },
  );
  const geoProcessQuery = trpc.sharepoint.processGeo.useQuery(
    { driveId: driveId ?? "", itemId: geoTarget?.id ?? "" },
    { enabled: Boolean(driveId) && geoTarget?.mode === "process" },
  );
  const geoQuery = geoTarget?.mode === "process" ? geoProcessQuery : geoCollectionQuery;
  const geoFiles = geoQuery.data ?? [];

  const openMutation = trpc.sharepoint.open.useMutation();

  /** Baixa+converte um arquivo e adiciona como camada no mapa principal (sem navegar). */
  async function addToMap(item: GeoPick): Promise<number> {
    const data = await openMutation.mutateAsync({
      driveId: driveId!,
      itemId: item.id,
      name: item.name,
      size: item.size,
    });
    addExternalLayer({
      // id estável pelo item: reabrir o mesmo arquivo atualiza a camada (não duplica).
      id: `sp-${item.id}`,
      name: data.name,
      geojson: data.geojson as GeoJsonObject,
      bounds: data.bounds ?? null,
      crs: data.crs ?? null,
      source: "Acervo SharePoint",
    });
    return data.featureCount ?? 0;
  }

  function clearSelection() {
    setSelected({});
  }

  function enterFolder(item: { id: string; name: string }) {
    setGeoTarget(null);
    clearSelection();
    setCrumbs((prev) => [...prev, { id: item.id, name: item.name }]);
  }

  // Clique numa pasta: na RAIZ ela é uma coleção (navega para listar os processos);
  // DENTRO de uma coleção ela é um processo (abre direto os geo daquele processo —
  // fluxo Acervo > coleção > processo > georreferenciados do processo).
  function onFolderClick(item: { id: string; name: string }) {
    clearSelection();
    if (crumbs.length >= 1) {
      setGeoTarget({ id: item.id, name: item.name, mode: "process" });
    } else {
      enterFolder(item);
    }
  }

  function goToCrumb(index: number) {
    // index === -1 => raiz
    setGeoTarget(null);
    clearSelection();
    setCrumbs((prev) => prev.slice(0, index + 1));
  }

  function toggleSelect(item: GeoPick) {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[item.id]) delete next[item.id];
      else next[item.id] = item;
      return next;
    });
  }

  function toggleSelectAll(list: GeoPick[]) {
    setSelected((prev) => {
      const allSel = list.length > 0 && list.every((i) => prev[i.id]);
      const next = { ...prev };
      if (allSel) list.forEach((i) => delete next[i.id]);
      else list.forEach((i) => (next[i.id] = i));
      return next;
    });
  }

  /** Abre um único arquivo e vai para o mapa. */
  async function openFile(item: GeoPick) {
    if (!driveId) return;
    setOpeningId(item.id);
    try {
      const features = await addToMap(item);
      if (features === 0) {
        toast.warning(`"${item.name}" aberto no mapa, mas sem feições legíveis.`);
      } else {
        toast.success(`"${item.name}" aberto no mapa principal (${features} feições).`);
      }
      navigate("/");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setOpeningId(null);
    }
  }

  /** Abre TODOS os selecionados de uma vez (sobreposição de malhas) e vai para o mapa. */
  async function openSelected() {
    if (!driveId) return;
    const picks = Object.values(selected);
    if (picks.length === 0) return;
    setBatch({ done: 0, total: picks.length });
    let ok = 0;
    let fail = 0;
    for (const pick of picks) {
      try {
        await addToMap(pick);
        ok += 1;
      } catch {
        fail += 1;
      }
      setBatch((b) => (b ? { ...b, done: b.done + 1 } : b));
    }
    setBatch(null);
    clearSelection();
    if (ok > 0) {
      toast.success(
        `${ok} malha(s) aberta(s) no mapa principal${fail > 0 ? ` · ${fail} falharam` : ""}.`,
      );
      navigate("/");
    } else {
      toast.error("Nenhuma malha pôde ser aberta.");
    }
  }

  const selectedCount = Object.keys(selected).length;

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
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-4 flex items-center gap-3">
        <CloudDownload className="h-7 w-7 text-sky-500" />
        <div>
          <h1 className="text-xl font-semibold">Acervo SharePoint — Coletor IPHAN</h1>
          <p className="text-sm text-slate-500">
            Navegue as coleções e abra os arquivos georreferenciados no mapa principal.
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

      {/* Painel de navegação */}
      <Card className="flex max-h-[76vh] flex-col">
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
          <p className="mt-1 text-xs text-slate-400">
            Marque vários arquivos para sobrepor as malhas no mapa principal (Início), ou
            abra um por vez.
          </p>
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
                  <Loader2 className="h-4 w-4 animate-spin" />{" "}
                  {geoTarget.mode === "process"
                    ? "Listando os georreferenciados do processo…"
                    : "Varrendo os processos…"}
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
                <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                  <span>{geoFiles.length} arquivo(s) geo encontrado(s).</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-sky-600">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      checked={geoFiles.length > 0 && geoFiles.every((g) => selected[g.id])}
                      onChange={() =>
                        toggleSelectAll(
                          geoFiles.map((g) => ({ id: g.id, name: g.name, size: g.size })),
                        )
                      }
                    />
                    Selecionar todos
                  </label>
                </div>
              )}
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {geoFiles.map((g) => (
                  <li key={g.id} className="flex items-center gap-2 py-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      checked={Boolean(selected[g.id])}
                      onChange={() => toggleSelect({ id: g.id, name: g.name, size: g.size })}
                      aria-label={`Selecionar ${g.name}`}
                    />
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
                      disabled={openingId === g.id || Boolean(batch)}
                      onClick={() => openFile({ id: g.id, name: g.name, size: g.size })}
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
                      title={
                        atRoot
                          ? `Abrir a coleção "${item.name}"`
                          : `Ver os georreferenciados do processo "${item.name}"`
                      }
                      onClick={() => onFolderClick(item)}
                    >
                      {atRoot ? (
                        <Folder className="h-4 w-4 shrink-0 text-amber-500" />
                      ) : (
                        <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                      )}
                      <span className="flex-1 truncate">{item.name}</span>
                      {atRoot && item.childCount > 0 && (
                        <Badge variant="secondary" className="shrink-0">
                          {item.childCount}
                        </Badge>
                      )}
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                    {atRoot && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="shrink-0 gap-1 px-2 text-sky-600"
                        title={`Listar TODOS os georreferenciados da coleção "${item.name}" (todos os processos de uma vez)`}
                        onClick={() => setGeoTarget({ id: item.id, name: item.name, mode: "collection" })}
                      >
                        <MapPin className="h-4 w-4" />
                        <span className="hidden sm:inline">Todos geo</span>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 py-2">
                    {item.isGeo ? (
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        checked={Boolean(selected[item.id])}
                        onChange={() =>
                          toggleSelect({ id: item.id, name: item.name, size: item.size })
                        }
                        aria-label={`Selecionar ${item.name}`}
                      />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    {item.isGeo && <MapPin className="h-4 w-4 shrink-0 text-sky-500" />}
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
                        disabled={openingId === item.id || Boolean(batch)}
                        onClick={() =>
                          openFile({ id: item.id, name: item.name, size: item.size })
                        }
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

      {/* Barra de ação: abrir vários (sobreposição de malhas) */}
      {(selectedCount > 0 || batch) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[1000] flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <Layers className="h-4 w-4 text-sky-500" />
            <span className="text-sm">
              {batch
                ? `Abrindo ${batch.done}/${batch.total}…`
                : `${selectedCount} selecionado(s)`}
            </span>
            <Button size="sm" onClick={openSelected} disabled={Boolean(batch) || selectedCount === 0}>
              {batch ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Abrir no mapa (sobrepor)"
              )}
            </Button>
            {!batch && (
              <Button size="sm" variant="ghost" className="gap-1 px-2" onClick={clearSelection}>
                <X className="h-4 w-4" /> Limpar
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
