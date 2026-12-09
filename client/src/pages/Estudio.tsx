import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Link, useSearch } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Download, Loader2, Save, Undo2, Redo2, ZoomIn, ZoomOut, AlignStartVertical, AlignCenterVertical, AlignEndVertical, AlignStartHorizontal, AlignCenterHorizontal, AlignEndHorizontal, AlignHorizontalDistributeCenter, AlignVerticalDistributeCenter, Lock, LockOpen, MessageCircle, Maximize } from "lucide-react";
import { defaultLayout, defaultStudioPaper, portraitLayout, studioBackgrounds, studioSymbols, type Layout, type Orientation, type Paper, type StudioBackground, type StudioProductStyle, type StudioSymbol } from "@shared/studioLayout";

type Box = { x: number; y: number; w: number; h: number };
type ElementId = keyof Layout;
const elementNames: Record<ElementId, string> = {
  principal: "Mapa principal", legenda: "Legenda", norte: "Norte", brasil: "Situação nacional", regional: "Situação regional",
};
const papers: Paper[] = ["A4", "A3", "A2", "A1", "A0"];
// C32 — distância no terreno em metros/quilômetros para a revisão técnica.
const fmtM = (m: number) => m >= 1000
  ? (m / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " km"
  : Math.round(m).toLocaleString("pt-BR") + " m";

// D05 — Biblioteca de modelos cartográficos por finalidade. Cada modelo apenas
// predefine folha/fundo/escala e indica as camadas úteis; não inventa dados.
type StudioModel = {
  id: string; grupo: "Empreendimento" | "Meio físico" | "Arqueologia" | "Atlas";
  nome: string; camadas: string; config: Partial<{ paper: Paper; orientation: Orientation; background: StudioBackground; grid: number; scale: number }>;
};
// C24/C25 — biblioteca ampliada de finalidades. Cada modelo só predefine
// folha/fundo/escala/grade e indica as camadas úteis; não cria dados nem
// resultados. A biblioteca pode crescer; "modelo" é ponto de partida, não
// "produto salvo".
const STUDIO_MODELS: StudioModel[] = [
  // Empreendimento
  { id: "emp-localizacao", grupo: "Empreendimento", nome: "Localização do empreendimento", camadas: "ADA/eixo, AID, AII, limites", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 25000 } },
  { id: "emp-influencia", grupo: "Empreendimento", nome: "Áreas de influência (ADA/AID/AII)", camadas: "ADA, AID, AII, municípios", config: { paper: "A3", orientation: "landscape", background: "claro", grid: 25000 } },
  { id: "emp-detalhe", grupo: "Empreendimento", nome: "Detalhe de trecho da LT", camadas: "eixo/ADA, seccionamentos, SE", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 10000 } },
  // Meio físico
  { id: "fis-topografia", grupo: "Meio físico", nome: "Topografia", camadas: "curvas, pontos cotados, ADA", config: { paper: "A3", orientation: "landscape", background: "esri-light-gray", grid: 10000 } },
  { id: "fis-relevo", grupo: "Meio físico", nome: "Relevo e hipsometria", camadas: "hipsometria/relevo, curvas, ADA", config: { paper: "A3", orientation: "landscape", background: "claro", grid: 10000 } },
  { id: "fis-hidrografia", grupo: "Meio físico", nome: "Hidrografia e bacias", camadas: "drenagem, bacias, ADA", config: { paper: "A3", orientation: "landscape", background: "claro", grid: 25000 } },
  { id: "fis-uso-solo", grupo: "Meio físico", nome: "Uso e cobertura do solo", camadas: "uso do solo (MapBiomas/WorldCover), ADA", config: { paper: "A3", orientation: "landscape", background: "claro", grid: 25000 } },
  // Arqueologia
  { id: "arq-sitios", grupo: "Arqueologia", nome: "Sítios e unidades de prospecção", camadas: "sítios, unidades, ADA", config: { paper: "A3", orientation: "landscape", background: "esri-light-gray", grid: 10000 } },
  { id: "arq-malha", grupo: "Arqueologia", nome: "Malha de campo planejada", camadas: "malha de pontos, ADA/eixo", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 5000 } },
  { id: "arq-delimitacao", grupo: "Arqueologia", nome: "Delimitação de sítio arqueológico", camadas: "sítio, limites, poços/sondagens", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 5000 } },
  { id: "arq-pocos", grupo: "Arqueologia", nome: "Poços-teste executados", camadas: "poços executados, malha planejada, ADA", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 5000 } },
  { id: "arq-planejado-executado", grupo: "Arqueologia", nome: "Planejado × executado", camadas: "malha planejada, poços executados, ADA", config: { paper: "A3", orientation: "landscape", background: "esri-light-gray", grid: 5000 } },
  // Atlas
  { id: "atlas-corredor", grupo: "Atlas", nome: "Corredor da ADA (1:4500)", camadas: "eixo/ADA, AID", config: { paper: "A3", orientation: "landscape", background: "esri-imagery", grid: 5000, scale: 4500 } },
  { id: "atlas-sitios-iphan", grupo: "Atlas", nome: "Atlas de localização dos sítios IPHAN", camadas: "sítios IPHAN, eixo/ADA, AII", config: { paper: "A3", orientation: "landscape", background: "esri-light-gray", grid: 10000 } },
];

export default function Estudio({ projectId: projectIdProp }: { projectId?: number } = {}) {
  const { isAuthenticated, loading } = useAuth();
  const search = useSearch();
  const projectId = projectIdProp ?? (Number(new URLSearchParams(search).get("projectId")) || 0);

  const projectsQuery = trpc.projects.list.useQuery(undefined, { enabled: isAuthenticated && !projectId });
  const studio = trpc.studioProducts.list.useQuery({ projectId }, { enabled: isAuthenticated && projectId > 0 });

  const [title, setTitle] = useState("Mapa de localização");
  const [paper, setPaper] = useState<Paper>(defaultStudioPaper);
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [grid, setGrid] = useState(25000);
  // D07 — escala principal explícita e ajustável; "" = automática (backend decide).
  const [scale, setScale] = useState<number | "">("");
  const [background, setBackground] = useState<StudioBackground>("esri-imagery");
  const [layerIds, setLayerIds] = useState<number[]>([]);
  const [layout, setLayout] = useState<Layout>(defaultLayout);
  const [marks, setMarks] = useState<{ empresa?: number; cliente?: number }>({});
  // D09 — estilo do produto por camada (contorno/preenchimento/espessura/símbolo).
  const [styles, setStyles] = useState<Record<number, StudioProductStyle>>({});
  const setLayerStyle = (id: number, patch: Partial<StudioProductStyle>) =>
    setStyles((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  const [productKey, setProductKey] = useState("");
  // C23 — estado de versão do produto (salvo / rascunho / alterações pendentes).
  // Captura o paramsKey no carregamento e em cada gravação como linha-base;
  // "sujo" = parâmetros atuais diferem da linha-base.
  const [baseline, setBaseline] = useState<string | null>(null);
  const pendingBaseline = useRef(true);
  // D06 — histórico de edição (desfazer/refazer), elemento selecionado (mover por
  // teclado) e zoom da folha (apenas visual, não altera a escala cartográfica).
  const [history, setHistory] = useState<Layout[]>([]);
  const [future, setFuture] = useState<Layout[]>([]);
  // C29 — seleção múltipla (Shift+clique) para distribuir/alinhar vários elementos.
  const [selected, setSelected] = useState<ElementId[]>([]);
  // C31 — trava de posição por elemento (auxílio de edição da sessão).
  const [locked, setLocked] = useState<Set<ElementId>>(() => new Set());
  const moved = useRef(false);
  const [sheetZoom, setSheetZoom] = useState(1);
  const brandsQuery = trpc.studioProducts.brands.useQuery(undefined, { enabled: isAuthenticated });
  const brands = brandsQuery.data ?? [];
  const [svg, setSvg] = useState("");
  // C32 — revisão técnica calculada pelo backend a partir da geometria.
  type Review = { crs: string; epsg: number; scale: number; auto: boolean; extentWidthM: number; extentHeightM: number; frameWidthM: number; frameHeightM: number; clipped: boolean };
  const [review, setReview] = useState<Review | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: ElementId; box: Box; x: number; y: number; resize: boolean } | null>(null);
  const [moving, setMoving] = useState<{ id: ElementId; box: Box }>();

  const layers = studio.data?.layers ?? [];
  const [pageW, pageH] = orientation === "portrait" ? [420, 594] : [594, 420];

  const products = studio.data?.products ?? [];

  // Carrega um produto (prancha) da biblioteca no editor, ou prepara um novo.
  type StudioConfig = Partial<{ title: string; paper: Paper; orientation: Orientation; grid: number; scale: number; background: StudioBackground; layerIds: number[]; layout: Layout; styles: Record<number, StudioProductStyle>; marks: { empresa?: number; cliente?: number } }>;
  function applyConfig(config: StudioConfig | undefined, key: string, fallbackTitle: string) {
    setProductKey(key);
    setTitle(config?.title ?? fallbackTitle);
    // D07 — novo produto abre em A3 (padrão); produto salvo antigo sem papel
    // mantém A2 para não alterar o formato de mapas já existentes.
    setPaper(config?.paper ?? (config ? "A2" : defaultStudioPaper));
    setOrientation(config?.orientation ?? "landscape");
    setGrid(config?.grid ?? 25000);
    setScale(typeof config?.scale === "number" ? config.scale : "");
    setBackground(config?.background ?? "esri-imagery");
    setLayerIds(Array.isArray(config?.layerIds) ? config!.layerIds! : []);
    setLayout(config?.layout ?? defaultLayout);
    setMarks(config?.marks ?? {});
    setStyles((config?.styles as Record<number, StudioProductStyle>) ?? {});
    setHistory([]);
    setFuture([]);
    setSelected([]);
    pendingBaseline.current = true; // C23 — próxima linha-base = estado recém-carregado
  }
  function openProduct(product?: { productKey: string; title: string; config: unknown }) {
    if (product) applyConfig(product.config as StudioConfig, product.productKey, product.title);
    else applyConfig(undefined, "", "Mapa de localização");
  }

  // Abre uma vez o produto de ?produto= ou o primeiro da biblioteca.
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current || !studio.data) return;
    hydrated.current = true;
    const wanted = new URLSearchParams(search).get("produto");
    const first = studio.data.products.find((p) => p.productKey === wanted) ?? studio.data.products[0];
    if (first) openProduct(first);
  }, [studio.data]);

  useEffect(() => { if (!layerIds.length && layers.length) setLayerIds(layers.map((l) => l.id)); }, [layers, layerIds.length]);

  const render = trpc.studioProducts.render.useMutation({
    onSuccess: (result) => { if (result.format === "svg") { setSvg(result.svg); setReview((result.review as Review | null) ?? null); } },
    onError: () => { setSvg(""); setReview(null); },
  });
  const save = trpc.studioProducts.save.useMutation({
    onSuccess: (saved) => { setProductKey(saved.productKey); pendingBaseline.current = true; void studio.refetch(); toast.success("Produto salvo"); },
    onError: (error) => toast.error(error.message),
  });
  const remove = trpc.studioProducts.remove.useMutation({
    onSuccess: () => { void studio.refetch(); openProduct(undefined); toast.success("Produto removido"); },
    onError: (error) => toast.error(error.message),
  });
  const currentConfig = () => ({ title, paper, orientation, grid, ...(scale ? { scale } : {}), background, layerIds, layout, styles, marks });
  const newKey = () => `prancha-${Date.now().toString(36)}`;
  const downloadPdf = (base64: string, filename: string) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };
  const exportAtlas = trpc.studioProducts.renderAtlas.useMutation({
    onSuccess: (result) => downloadPdf(result.base64, result.filename),
    onError: (error) => toast.error(error.message),
  });
  const exportPdf = trpc.studioProducts.render.useMutation({
    onSuccess: (result) => { if (result.format === "pdf") downloadPdf(result.base64, result.filename); },
    onError: (error) => toast.error(error.message),
  });
  // D11 — atlas por corredor da ADA.
  const exportCorridor = trpc.studioProducts.renderCorridorAtlas.useMutation({
    onSuccess: (result) => downloadPdf(result.base64, result.filename),
    onError: (error) => toast.error(error.message),
  });
  const saveBrand = trpc.studioProducts.saveBrand.useMutation({
    onSuccess: (brand) => {
      void brandsQuery.refetch();
      setMarks((current) => ({ ...current, [brand.kind]: brand.id }));
      toast.success("Marca cadastrada.");
    },
    onError: (error) => toast.error(error.message),
  });
  const uploadBrand = (kind: "empresa" | "cliente", file: File) => {
    if (file.type !== "image/png") { toast.error("Envie o logotipo em PNG."); return; }
    const reader = new FileReader();
    reader.onload = () => saveBrand.mutate({ name: file.name.replace(/\.[^.]+$/, "").slice(0, 120) || kind, kind, image: String(reader.result) });
    reader.readAsDataURL(file);
  };
  const [columns, setColumns] = useState(2);
  const [rows, setRows] = useState(2);
  const [overlap, setOverlap] = useState(10);
  // D11 — modo do atlas: retangular (grade) ou corredor (ao longo do eixo/ADA).
  const [atlasMode, setAtlasMode] = useState<"retangular" | "corredor">("retangular");
  const [axisLayerId, setAxisLayerId] = useState<number | undefined>(undefined);
  const [corridorScale, setCorridorScale] = useState(4500);
  const lineLayers = layers.filter((l) => l.line);

  // Prévia ao vivo (debounce) sempre que os parâmetros mudam.
  const paramsKey = useMemo(() => JSON.stringify([title, paper, orientation, grid, scale, background, layerIds, layout, styles, marks]), [title, paper, orientation, grid, scale, background, layerIds, layout, styles, marks]);
  useEffect(() => {
    if (!projectId || !layerIds.length) { setSvg(""); return; }
    const timer = window.setTimeout(() => {
      render.mutate({ projectId, layerIds, format: "svg", title, paper, orientation, grid, ...(scale ? { scale } : {}), background, layout, styles, marks });
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, projectId]);

  // C23 — captura a linha-base assim que os parâmetros refletem o estado
  // recém-carregado ou recém-salvo (applyConfig/save marcam pendingBaseline).
  useEffect(() => {
    if (pendingBaseline.current) { setBaseline(paramsKey); pendingBaseline.current = false; }
  }, [paramsKey]);
  const dirty = baseline !== null && baseline !== paramsKey;
  // Estado legível da versão do produto para o indicador do cabeçalho.
  const versionState = !productKey
    ? { label: "Rascunho — não salvo na biblioteca", tone: "text-amber-600" }
    : dirty
      ? { label: "Alterações não salvas", tone: "text-amber-600" }
      : { label: "Versão salva", tone: "text-emerald-600" };

  // C30 — navegação do CONTEÚDO do mapa principal: ajusta a escala cartográfica
  // (distinta do zoom visual da folha e da edição da caixa). Parte da escala
  // efetiva atual (review.scale, calculada pela geometria) e arredonda para
  // passos legíveis; a escala principal acompanha o conteúdo e é persistida.
  const frameScale = (factor: number) => {
    const base = typeof scale === "number" ? scale : review?.scale ?? 0;
    if (!base) return;
    const next = Math.max(500, Math.round((base * factor) / 500) * 500);
    setScale(next);
  };

  const clampN = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const isLocked = (id: ElementId) => locked.has(id);
  function toggleSelect(id: ElementId, additive: boolean) {
    if (moved.current) { moved.current = false; return; } // não re-selecionar após arrastar
    setSelected((cur) => additive ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id]);
  }
  function start(event: PointerEvent<HTMLButtonElement>, id: ElementId, resize: boolean) {
    moved.current = false;
    if (event.button !== 0 || isLocked(id)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id, box: layout[id], x: event.clientX, y: event.clientY, resize };
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current, bounds = sheet.current?.getBoundingClientRect();
    if (!active || !bounds?.width || !bounds.height) return;
    moved.current = true;
    const dx = (event.clientX - active.x) * pageW / bounds.width, dy = (event.clientY - active.y) * pageH / bounds.height;
    const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
    const { x, y, w, h } = active.box;
    const box = active.resize
      ? { x, y, w: clamp(w + dx, 10, pageW - x), h: clamp(h + dy, 10, pageH - y) }
      : { x: clamp(x + dx, 0, pageW - w), y: clamp(y + dy, 0, pageH - h), w, h };
    setMoving({ id: active.id, box });
  }
  // D06 — aplica uma mudança de layout registrando o estado anterior no histórico.
  function commitLayout(next: Layout) {
    setHistory((past) => [...past.slice(-49), layout]);
    setFuture([]);
    setLayout(next);
  }
  function undo() {
    setHistory((past) => {
      if (!past.length) return past;
      setFuture((next) => [layout, ...next.slice(0, 49)]);
      setLayout(past[past.length - 1]);
      return past.slice(0, -1);
    });
  }
  function redo() {
    setFuture((next) => {
      if (!next.length) return next;
      setHistory((past) => [...past.slice(-49), layout]);
      setLayout(next[0]);
      return next.slice(1);
    });
  }
  // C29/C31 — move por teclado todos os elementos selecionados (exceto travados).
  function nudgeSelected(dx: number, dy: number) {
    const ids = selected.filter((id) => !isLocked(id));
    if (!ids.length) return;
    const next = { ...layout };
    for (const id of ids) {
      const box = layout[id];
      next[id] = { ...box, x: clampN(box.x + dx, 0, pageW - box.w), y: clampN(box.y + dy, 0, pageH - box.h) };
    }
    commitLayout(next);
  }
  // C31 — alinhar 2+ elementos pela caixa envolvente da seleção.
  type AlignKind = "left" | "hcenter" | "right" | "top" | "vcenter" | "bottom";
  function align(kind: AlignKind) {
    const ids = selected.filter((id) => !isLocked(id));
    if (ids.length < 2) return;
    const boxes = ids.map((id) => layout[id]);
    const minX = Math.min(...boxes.map((b) => b.x)), maxR = Math.max(...boxes.map((b) => b.x + b.w));
    const minY = Math.min(...boxes.map((b) => b.y)), maxB = Math.max(...boxes.map((b) => b.y + b.h));
    const cx = (minX + maxR) / 2, cy = (minY + maxB) / 2;
    const next = { ...layout };
    for (const id of ids) {
      const b = layout[id];
      let { x, y } = b;
      if (kind === "left") x = minX; else if (kind === "right") x = maxR - b.w; else if (kind === "hcenter") x = cx - b.w / 2;
      else if (kind === "top") y = minY; else if (kind === "bottom") y = maxB - b.h; else if (kind === "vcenter") y = cy - b.h / 2;
      next[id] = { ...b, x: clampN(x, 0, pageW - b.w), y: clampN(y, 0, pageH - b.h) };
    }
    commitLayout(next);
  }
  // C29 — distribuir 3+ elementos com espaçamento igual, preservando os extremos.
  function distribute(axis: "h" | "v") {
    const ids = selected.filter((id) => !isLocked(id));
    if (ids.length < 3) return;
    const center = (b: Box) => (axis === "h" ? b.x + b.w / 2 : b.y + b.h / 2);
    const sorted = [...ids].sort((a, b) => center(layout[a]) - center(layout[b]));
    const c0 = center(layout[sorted[0]]), c1 = center(layout[sorted[sorted.length - 1]]);
    const step = (c1 - c0) / (sorted.length - 1);
    const next = { ...layout };
    sorted.forEach((id, i) => {
      if (i === 0 || i === sorted.length - 1) return; // extremos fixos
      const b = layout[id], target = c0 + step * i;
      next[id] = axis === "h"
        ? { ...b, x: clampN(target - b.w / 2, 0, pageW - b.w) }
        : { ...b, y: clampN(target - b.h / 2, 0, pageH - b.h) };
    });
    commitLayout(next);
  }
  function toggleLockSelected() {
    if (!selected.length) return;
    setLocked((cur) => {
      const next = new Set(cur);
      const allLocked = selected.every((id) => cur.has(id));
      for (const id of selected) { if (allLocked) next.delete(id); else next.add(id); }
      return next;
    });
  }
  function finish() {
    drag.current = null;
    if (moving) commitLayout({ ...layout, [moving.id]: moving.box });
    setMoving(undefined);
  }

  if (!loading && !isAuthenticated) return <div className="container py-8">Entre para usar o Estúdio Cartográfico.</div>;

  if (!projectId) {
    return (
      <div className="container py-8">
        <h1 className="mb-2 text-3xl font-bold">Estúdio Cartográfico</h1>
        <p className="mb-6 text-muted-foreground">Escolha um projeto para montar e exportar pranchas (A4–A0).</p>
        <ul className="space-y-2">
          {(projectsQuery.data ?? []).map((project) => (
            <li key={project.id}>
              <Link href={`/estudio?projectId=${project.id}`} className="block rounded-lg border p-3 hover:bg-accent">
                <strong>{project.name}</strong> <span className="text-xs text-muted-foreground">{project.code}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const field = "w-full";
  return (
    <div className="container grid gap-4 py-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-4 rounded-xl border bg-card p-4">
        <div>
          <h1 className="text-xl font-semibold">Estúdio Cartográfico</h1>
          <p className="text-xs text-muted-foreground">Monte a prancha e exporte em PDF.</p>
        </div>
        <div className="space-y-1 rounded-lg border bg-muted/30 p-2">
          <Label className="text-xs">Modelos cartográficos</Label>
          <Select value="" onValueChange={(id) => {
            const model = STUDIO_MODELS.find((m) => m.id === id);
            if (!model) return;
            applyConfig({ title: model.nome, ...model.config }, "", model.nome);
            setScale(model.config.scale ?? "");
          }}>
            <SelectTrigger><SelectValue placeholder="Começar a partir de um modelo…" /></SelectTrigger>
            <SelectContent>
              {(["Empreendimento", "Meio físico", "Arqueologia", "Atlas"] as const).map((grupo) => (
                <SelectGroup key={grupo}>
                  <SelectLabel>{grupo}</SelectLabel>
                  {STUDIO_MODELS.filter((m) => m.grupo === grupo).map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <span className="flex flex-col">
                        <span>{m.nome}</span>
                        <span className="text-[11px] text-muted-foreground">Camadas úteis: {m.camadas}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[11px] text-muted-foreground">
            O modelo predefine folha, fundo e escala e indica as camadas úteis; selecione as camadas do projeto abaixo. Não inventa relevo, sítios ou resultados.
          </p>
        </div>
        <div className="space-y-1 rounded-lg border bg-muted/30 p-2">
          <Label className="text-xs">Biblioteca de pranchas</Label>
          <Select value={productKey || "__new"} onValueChange={(v) => v === "__new" ? openProduct(undefined) : openProduct(products.find((p) => p.productKey === v))}>
            <SelectTrigger><SelectValue placeholder="Nova prancha" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__new">+ Nova prancha</SelectItem>
              {products.map((p) => <SelectItem key={p.productKey} value={p.productKey}>{p.title}</SelectItem>)}
            </SelectContent>
          </Select>
          {/* C23 — estado de versão sempre visível (espelha a legibilidade da prévia). */}
          <p className={`flex items-center gap-1.5 pt-0.5 text-[11px] font-medium ${versionState.tone}`}>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
            {versionState.label}
          </p>
          <div className="flex flex-wrap gap-1 pt-1">
            {/* "+ Nova prancha" já está no seletor acima; evita ação duplicada. */}
            <Button size="sm" variant="outline" disabled={save.isPending || !layerIds.length}
              onClick={() => save.mutate({ projectId, productKey: newKey(), title: title + " (cópia)", config: { ...currentConfig(), title: title + " (cópia)" } })}>Duplicar</Button>
            <Button size="sm" variant="outline" disabled={!productKey || remove.isPending}
              onClick={() => { if (window.confirm("Remover esta prancha da biblioteca?")) remove.mutate({ projectId, productKey }); }}>Excluir</Button>
          </div>
        </div>
        <div className="space-y-1"><Label htmlFor="studio-title">Título</Label>
          <Input id="studio-title" className={field} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1"><Label>Papel</Label>
            <Select value={paper} onValueChange={(v) => setPaper(v as Paper)}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{papers.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1"><Label>Orientação</Label>
            <Select value={orientation} onValueChange={(v) => { setOrientation(v as Orientation); commitLayout(v === "portrait" ? portraitLayout : defaultLayout); }}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="landscape">Paisagem</SelectItem><SelectItem value="portrait">Retrato</SelectItem></SelectContent></Select></div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1"><Label htmlFor="studio-grid">Grade UTM (m)</Label>
            <Input id="studio-grid" className={field} type="number" min={1000} max={50000} step={1000} value={grid} onChange={(e) => setGrid(Number(e.target.value) || 25000)} /></div>
          <div className="space-y-1"><Label htmlFor="studio-scale">Escala 1:</Label>
            <Input id="studio-scale" className={field} type="number" min={1000} step={1000} placeholder="automática"
              value={scale} onChange={(e) => { const v = Number(e.target.value); setScale(Number.isFinite(v) && v >= 1000 ? Math.round(v) : ""); }} /></div>
        </div>
        <p className="text-[11px] text-muted-foreground">Escala vazia = enquadramento automático. Imprima a 100%; "Ajustar à página" altera a escala.</p>
        <div className="space-y-1"><Label>Fundo do mapa</Label>
          <Select value={background} onValueChange={(v) => setBackground(v as StudioBackground)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{(Object.entries(studioBackgrounds) as [StudioBackground, string][]).map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent></Select></div>
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer font-medium">Marcas da folha</summary>
          {(["empresa", "cliente"] as const).map((kind) => (
            <div key={kind} className="mt-3 space-y-1">
              <Label>{kind === "empresa" ? "Empresa responsável" : "Cliente"}</Label>
              <Select
                value={String(marks[kind] ?? 0)}
                onValueChange={(v) => setMarks((current) => ({ ...current, [kind]: Number(v) || undefined }))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">{kind === "empresa" ? "Sem marca da empresa" : "Sem marca do cliente"}</SelectItem>
                  {brands.filter((b) => b.kind === kind).map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <label className="block text-xs text-muted-foreground">
                Carregar logotipo PNG {kind === "empresa" ? "da empresa" : "do cliente"}
                <input type="file" accept="image/png" className="mt-1 block w-full text-xs" disabled={saveBrand.isPending}
                  onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) uploadBrand(kind, file); }} />
              </label>
            </div>
          ))}
        </details>
        <div className="space-y-1">
          <Label>Camadas do produto</Label>
          {layers.length === 0 && <p className="text-xs text-muted-foreground">Este projeto ainda não tem camadas vetoriais.</p>}
          {layers.map((layer) => (
            <label key={layer.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={layerIds.includes(layer.id)} onChange={(e) =>
                setLayerIds((ids) => e.target.checked ? [...ids, layer.id] : ids.filter((id) => id !== layer.id))} />
              {layer.name}
            </label>
          ))}
        </div>
        {/* D09 — simbologia do produto por camada: contorno e preenchimento
            independentes, espessura em mm, símbolo e tamanho para pontos. */}
        {layerIds.length > 0 && (
          <details className="rounded-lg border p-3 text-sm">
            <summary className="cursor-pointer font-medium">Simbologia por camada</summary>
            <div className="mt-2 space-y-3">
              {layers.filter((l) => layerIds.includes(l.id)).map((layer) => {
                const st = styles[layer.id] ?? {};
                return (
                  <div key={layer.id} className="space-y-1.5 rounded-md border p-2">
                    <p className="truncate text-xs font-medium" title={layer.name}>{layer.name}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                      <label className="flex items-center gap-1">Traço
                        <input type="color" aria-label={`Cor do traço de ${layer.name}`} value={st.color ?? layer.color ?? "#1d4ed8"}
                          onChange={(e) => setLayerStyle(layer.id, { color: e.target.value })} /></label>
                      {layer.area && (
                        <>
                          <label className="flex items-center gap-1">Preench.
                            <input type="color" aria-label={`Cor de preenchimento de ${layer.name}`} value={st.fillColor ?? st.color ?? layer.color ?? "#1d4ed8"}
                              onChange={(e) => setLayerStyle(layer.id, { fillColor: e.target.value })} /></label>
                          <label className="flex items-center gap-1">Opac.
                            <input type="range" min={0} max={1} step={0.05} className="w-16" aria-label={`Opacidade de ${layer.name}`}
                              value={st.fillOpacity ?? 0.3} onChange={(e) => setLayerStyle(layer.id, { fillOpacity: Number(e.target.value) })} /></label>
                        </>
                      )}
                      {(layer.area || layer.line) && (
                        <label className="flex items-center gap-1">Espessura mm
                          <Input type="number" min={0.1} max={5} step={0.1} className="h-7 w-16" aria-label={`Espessura de ${layer.name}`}
                            value={st.widthMm ?? ""} placeholder="auto" onChange={(e) => { const v = Number(e.target.value); setLayerStyle(layer.id, { widthMm: Number.isFinite(v) && v > 0 ? v : undefined }); }} /></label>
                      )}
                      {layer.point && (
                        <>
                          <label className="flex items-center gap-1">Símbolo
                            <select className="h-7 rounded-md border bg-background px-1" aria-label={`Símbolo de ${layer.name}`}
                              value={st.symbol ?? "circulo"} onChange={(e) => setLayerStyle(layer.id, { symbol: e.target.value as StudioSymbol })}>
                              {(Object.entries(studioSymbols) as [StudioSymbol, string][]).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                            </select></label>
                          <label className="flex items-center gap-1">Tam. mm
                            <Input type="number" min={0.5} max={20} step={0.5} className="h-7 w-16" aria-label={`Tamanho do símbolo de ${layer.name}`}
                              value={st.sizeMm ?? ""} placeholder="auto" onChange={(e) => { const v = Number(e.target.value); setLayerStyle(layer.id, { sizeMm: Number.isFinite(v) && v > 0 ? v : undefined }); }} /></label>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        )}
        {/* C32 — Revisão técnica visível, calculada pela geometria das feições.
            Mostra CRS, extensão métrica, escala efetiva e aviso de corte antes
            de exportar; não é checklist, são números reais da prancha. */}
        {review && (
          <div className={`space-y-1 rounded-lg border p-3 text-[11px] ${review.clipped ? "border-amber-400 bg-amber-50" : "bg-muted/30"}`}>
            <p className="text-xs font-medium">Revisão técnica</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
              <dt className="text-muted-foreground">CRS</dt><dd>{review.crs} · EPSG:{review.epsg}</dd>
              <dt className="text-muted-foreground">Escala</dt><dd>1:{review.scale.toLocaleString("pt-BR")}{review.auto ? " (automática)" : ""}</dd>
              <dt className="text-muted-foreground">Extensão das feições</dt><dd>{fmtM(review.extentWidthM)} × {fmtM(review.extentHeightM)}</dd>
              <dt className="text-muted-foreground">Área do quadro</dt><dd>{fmtM(review.frameWidthM)} × {fmtM(review.frameHeightM)}</dd>
            </dl>
            {review.clipped
              ? <p role="alert" className="font-medium text-amber-700">As feições não cabem no quadro nesta escala: parte do conteúdo será cortada. Reduza a escala (número maior) ou ajuste o enquadramento antes de exportar.</p>
              : <p className="text-emerald-700">As feições cabem no quadro principal nesta escala.</p>}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={save.isPending || !layerIds.length} onClick={() => save.mutate({
            projectId, productKey: productKey || newKey(), title,
            config: currentConfig(),
          })}>{save.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}Salvar</Button>
          <Button size="sm" variant="outline" disabled={exportPdf.isPending || !layerIds.length} onClick={() =>
            exportPdf.mutate({ projectId, layerIds, format: "pdf", title, paper, orientation, grid, ...(scale ? { scale } : {}), background, layout, styles, marks })}>
            {exportPdf.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}Exportar PDF</Button>
          {/* C54 — ação contextual da Atena. Abre o chat já autorizado (que deriva e
              valida o projeto pela URL) com um rascunho que cita o produto atual;
              o pedido é revisado e confirmado pela pessoa, não sobrescreve o original. */}
          <Button size="sm" variant="ghost" onClick={() => window.dispatchEvent(new CustomEvent("studio-open-atena", {
            detail: `No Estúdio deste projeto, prancha "${title}"${productKey ? "" : " (rascunho não salvo)"}: `,
          }))}><MessageCircle className="mr-1.5 h-4 w-4" />Abrir com a Atena</Button>
        </div>
        <p className="text-[11px] text-muted-foreground">A Atena recebe o projeto e a prancha atual como contexto; você revisa e confirma cada ação. Ela não troca de projeto nem sobrescreve o produto salvo.</p>
        <p className="text-[11px] text-muted-foreground">Arraste os elementos pelo nome; puxe o canto para redimensionar.</p>

        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer font-medium">Atlas multipágina</summary>
          <div className="mt-2 space-y-1">
            <Label>Modo do atlas</Label>
            <Select value={atlasMode} onValueChange={(v) => setAtlasMode(v as "retangular" | "corredor")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="retangular">Retangular (grade de colunas × linhas)</SelectItem>
                <SelectItem value="corredor">Corredor (ao longo do eixo / ADA)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {atlasMode === "retangular" ? (
            <>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div className="space-y-1"><Label htmlFor="atlas-cols">Colunas</Label><Input id="atlas-cols" type="number" min={1} max={8} value={columns} onChange={(e) => setColumns(Math.min(8, Math.max(1, Number(e.target.value) || 1)))} /></div>
                <div className="space-y-1"><Label htmlFor="atlas-rows">Linhas</Label><Input id="atlas-rows" type="number" min={1} max={8} value={rows} onChange={(e) => setRows(Math.min(8, Math.max(1, Number(e.target.value) || 1)))} /></div>
                <div className="space-y-1"><Label htmlFor="atlas-ov">Sobrep. %</Label><Input id="atlas-ov" type="number" min={0} max={30} value={overlap} onChange={(e) => setOverlap(Math.min(30, Math.max(0, Number(e.target.value) || 0)))} /></div>
              </div>
              <Button size="sm" variant="outline" className="mt-2 w-full" disabled={exportAtlas.isPending || !layerIds.length || columns * rows > 24} onClick={() =>
                exportAtlas.mutate({ projectId, layerIds, columns, rows, overlap, grid, title, paper, orientation, ...(scale ? { scale } : {}), background, layout, styles, marks })}>
                {exportAtlas.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}Exportar atlas PDF ({columns * rows} folhas)</Button>
              {columns * rows > 24 && <p className="mt-1 text-[11px] text-destructive">Máximo de 24 folhas.</p>}
            </>
          ) : (
            <>
              <div className="mt-2 space-y-1">
                <Label htmlFor="atlas-axis">Eixo (diretriz linear / ADA)</Label>
                <Select value={axisLayerId != null ? String(axisLayerId) : "__auto"} onValueChange={(v) => setAxisLayerId(v === "__auto" ? undefined : Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__auto">Detectar automaticamente (linha mais longa)</SelectItem>
                    {lineLayers.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {lineLayers.length === 0 && <p className="text-[11px] text-amber-700">Nenhuma camada de linhas neste projeto; o corredor precisa de um eixo.</p>}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div className="space-y-1"><Label htmlFor="corr-scale">Escala 1:</Label><Input id="corr-scale" type="number" min={1000} step={500} value={corridorScale} onChange={(e) => setCorridorScale(Math.max(1000, Number(e.target.value) || 4500))} /></div>
                <div className="space-y-1"><Label htmlFor="corr-grid">Grade m</Label><Input id="corr-grid" type="number" min={1000} max={50000} step={1000} value={grid} onChange={(e) => setGrid(Number(e.target.value) || 25000)} /></div>
                <div className="space-y-1"><Label htmlFor="corr-ov">Sobrep. %</Label><Input id="corr-ov" type="number" min={0} max={30} value={overlap} onChange={(e) => setOverlap(Math.min(30, Math.max(0, Number(e.target.value) || 0)))} /></div>
              </div>
              <Button size="sm" variant="outline" className="mt-2 w-full" disabled={exportCorridor.isPending || !layerIds.length} onClick={() =>
                exportCorridor.mutate({ projectId, layerIds, ...(axisLayerId != null ? { axisLayerId } : {}), overlap, grid, title, paper, orientation, scale: corridorScale, background, layout, styles, marks })}>
                {exportCorridor.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}Exportar atlas por corredor</Button>
              <p className="mt-1 text-[11px] text-muted-foreground">Folhas A3 seguem o eixo, começando em 1:4500 (ajustável), com índice e sobreposição. A ADA é o foco; use a AII apenas como contexto.</p>
            </>
          )}
        </details>
      </aside>

      <section className="rounded-xl border bg-muted/40 p-3">
        {/* D06 — barra de edição: desfazer/refazer e zoom da folha (apenas visual). */}
        <div className="mb-2 flex flex-wrap items-center gap-1">
          <Button size="sm" variant="outline" disabled={!history.length} onClick={undo} title="Desfazer (Ctrl+Z)" aria-label="Desfazer"><Undo2 className="h-4 w-4" /></Button>
          <Button size="sm" variant="outline" disabled={!future.length} onClick={redo} title="Refazer (Ctrl+Y)" aria-label="Refazer"><Redo2 className="h-4 w-4" /></Button>
          <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
          <Button size="sm" variant="outline" onClick={() => setSheetZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))} title="Reduzir zoom da folha" aria-label="Reduzir zoom da folha"><ZoomOut className="h-4 w-4" /></Button>
          <span className="w-12 text-center text-xs tabular-nums">{Math.round(sheetZoom * 100)}%</span>
          <Button size="sm" variant="outline" onClick={() => setSheetZoom((z) => Math.min(3, Math.round((z + 0.25) * 100) / 100))} title="Ampliar zoom da folha" aria-label="Ampliar zoom da folha"><ZoomIn className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setSheetZoom(1)} disabled={sheetZoom === 1} title="Zoom 100%">100%</Button>
          <span className="ml-auto text-[11px] text-muted-foreground">
            {selected.length === 0
              ? "Clique no nome de um elemento; Shift+clique seleciona vários"
              : selected.length === 1
                ? `Selecionado: ${elementNames[selected[0]]} · setas movem (Shift = 10 mm)`
                : `${selected.length} elementos · alinhe, distribua ou mova com as setas`}
          </span>
        </div>
        {/* C30 — navegação do conteúdo cartográfico (escala das feições),
            separada do zoom da folha (acima) e da edição da caixa (arrastar). */}
        {review && (
          <div className="mb-2 flex flex-wrap items-center gap-1 rounded-md border bg-background/60 p-1">
            <span className="px-1 text-[11px] text-muted-foreground">Conteúdo do mapa:</span>
            <Button size="sm" variant="outline" onClick={() => frameScale(0.8)} title="Aproximar as feições (reduz a escala cartográfica)"><ZoomIn className="mr-1 h-4 w-4" />Aproximar</Button>
            <Button size="sm" variant="outline" onClick={() => frameScale(1.25)} title="Afastar as feições (amplia a escala cartográfica)"><ZoomOut className="mr-1 h-4 w-4" />Afastar</Button>
            <Button size="sm" variant="ghost" onClick={() => setScale("")} disabled={scale === ""} title="Enquadrar todas as feições (escala automática)"><Maximize className="mr-1 h-4 w-4" />Enquadrar feições</Button>
            <span className="ml-1 text-[11px] tabular-nums text-muted-foreground">Escala 1:{review.scale.toLocaleString("pt-BR")}{scale === "" ? " (automática)" : ""}</span>
          </div>
        )}
        {/* C29/C31 — alinhamento, distribuição (3+) e trava de posição. */}
        {selected.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1 rounded-md border bg-background/60 p-1">
            <span className="px-1 text-[11px] text-muted-foreground">Alinhar:</span>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("left")} title="Alinhar à esquerda" aria-label="Alinhar à esquerda"><AlignStartVertical className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("hcenter")} title="Centralizar horizontalmente" aria-label="Centralizar horizontalmente"><AlignCenterVertical className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("right")} title="Alinhar à direita" aria-label="Alinhar à direita"><AlignEndVertical className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("top")} title="Alinhar ao topo" aria-label="Alinhar ao topo"><AlignStartHorizontal className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("vcenter")} title="Centralizar verticalmente" aria-label="Centralizar verticalmente"><AlignCenterHorizontal className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 2} onClick={() => align("bottom")} title="Alinhar à base" aria-label="Alinhar à base"><AlignEndHorizontal className="h-4 w-4" /></Button>
            <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
            <span className="px-1 text-[11px] text-muted-foreground">Distribuir:</span>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 3} onClick={() => distribute("h")} title="Distribuir horizontalmente (3+)" aria-label="Distribuir horizontalmente"><AlignHorizontalDistributeCenter className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-7 w-7 p-0" disabled={selected.length < 3} onClick={() => distribute("v")} title="Distribuir verticalmente (3+)" aria-label="Distribuir verticalmente"><AlignVerticalDistributeCenter className="h-4 w-4" /></Button>
            <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
            <Button size="sm" variant="outline" className="h-7 gap-1 px-2" onClick={toggleLockSelected} title="Travar/destravar posição"
              aria-label="Travar ou destravar posição">
              {selected.every((id) => locked.has(id)) ? <LockOpen className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              <span className="text-[11px]">{selected.every((id) => locked.has(id)) ? "Destravar" : "Travar"}</span>
            </Button>
          </div>
        )}
        <div
          className="overflow-auto"
          tabIndex={0}
          role="application"
          aria-label="Folha do Estúdio Cartográfico"
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") { event.preventDefault(); redo(); return; }
            if (!selected.length) return;
            const delta = event.shiftKey ? 10 : 1;
            const moves: Record<string, [number, number]> = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
            const move2 = moves[event.key];
            if (move2) { event.preventDefault(); nudgeSelected(move2[0], move2[1]); }
          }}
        >
          <div ref={sheet} className="relative mx-auto" style={{ aspectRatio: `${pageW} / ${pageH}`, width: `${sheetZoom * 100}%`, maxWidth: sheetZoom <= 1 ? "100%" : "none" }}>
            {svg
              ? <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
              : <div className="grid h-full w-full place-items-center rounded bg-white text-sm text-muted-foreground">{render.isPending ? "Montando a prévia…" : layerIds.length ? "Ajuste os parâmetros" : "Selecione ao menos uma camada"}</div>}
            {(Object.keys(elementNames) as ElementId[]).map((id) => {
              const box = moving?.id === id ? moving.box : layout[id];
              const isSel = selected.includes(id);
              const lock = isLocked(id);
              const borderClass = lock ? "border-dashed border-slate-500" : isSel ? "border-amber-500" : "border-blue-600";
              const labelBg = lock ? "bg-slate-600" : isSel ? "bg-amber-600" : "bg-blue-700";
              return (
                <div key={id} className={"pointer-events-none absolute border " + borderClass} style={{
                  left: box.x / pageW * 100 + "%", top: box.y / pageH * 100 + "%", width: box.w / pageW * 100 + "%", height: box.h / pageH * 100 + "%",
                }}>
                  <button type="button" aria-label={(lock ? "Travado: " : "Mover ") + elementNames[id]} aria-pressed={isSel}
                    className={"pointer-events-auto absolute -top-4 left-0 touch-none whitespace-nowrap px-1 text-[10px] text-white " + (lock ? "cursor-not-allowed" : "cursor-move") + " " + labelBg}
                    onClick={(e) => toggleSelect(id, e.shiftKey)}
                    onPointerDown={(e) => { if (!lock && !e.shiftKey && !isSel) setSelected([id]); start(e, id, false); }} onPointerMove={move} onPointerUp={finish} onPointerCancel={() => { drag.current = null; setMoving(undefined); }}>{lock ? "🔒 " : ""}{elementNames[id]}</button>
                  {!lock && (
                    <button type="button" aria-label={"Redimensionar " + elementNames[id]}
                      className="pointer-events-auto absolute -bottom-1 -right-1 size-3 cursor-nwse-resize touch-none rounded-sm border border-white bg-blue-700"
                      onPointerDown={(e) => { if (!isSel) setSelected([id]); start(e, id, true); }} onPointerMove={move} onPointerUp={finish} onPointerCancel={() => { drag.current = null; setMoving(undefined); }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
