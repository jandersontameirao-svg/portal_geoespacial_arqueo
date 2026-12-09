/**
 * Renderizador de prancha do Estúdio Cartográfico (SVG/PDF). Porte do núcleo de
 * preview/previa-raster/angicos/prancha.mts do Codex, GENERALIZADO: zona UTM
 * derivada das feições (não mais 24S fixa), título do produto e legenda pelas
 * próprias camadas. Compõe moldura, grade UTM, feições, legenda, norte, escala
 * e bloco de identificação. Insets de situação, bases Esri e rasters ficam para
 * um próximo incremento.
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import nodePath from "node:path";
import proj4 from "proj4";
import { defaultLayout, portraitLayout, paperSize, paperFactor, studioSymbolPoints, linearAtlasScale, type Layout, type Orientation, type Paper, type StudioProductStyle, type StudioSymbol } from "../shared/studioLayout";

const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { jsPDF } = require("jspdf");

const ink = "#202020";
const mm = 1000;

// Tom de fundo do quadro principal para os fundos LOCAIS (sem imagem Esri).
// Antes todos caíam em branco puro — a folha "Cartográfico" ficava vazia e
// feia. Cada opção agora tem um tom próprio, coerente com os quadros de
// situação (que já usam "#eef3f4"). Fundos Esri recebem imagem por cima.
function backgroundFill(bg?: string): string {
  switch (bg) {
    case "claro": return "#eef1ef";       // Cinza claro
    case "cartografico": return "#e8eef0"; // Cartográfico (papel topográfico suave)
    case "branco": return "#ffffff";       // Branco com limites
    case "nenhum": return "#ffffff";       // Sem base
    default: return "#ffffff";
  }
}
type Point = [number, number];
type Shape = { type: string; coordinates: any };
type Feature = { geometry: Shape; properties?: Record<string, unknown> | null };
export type RenderLayer = { id?: number; name: string; layerData: { features: Feature[] }; defaultStyle?: { color?: string; weight?: number; fillOpacity?: number } | null };
export type Sheet = { center: Point; scale: number; number?: number; total?: number; grid?: number };
export type RenderOptions = { paper?: Paper; orientation?: Orientation; title?: string; grid?: number; layout?: Layout; scale?: number; labels?: boolean; sheet?: Sheet; document?: any; index?: Sheet[]; background?: string; baseImages?: { principal?: string; brasil?: string; regional?: string }; styles?: Record<number, StudioProductStyle>; marks?: { empresaImage?: string; empresaName?: string; clienteImage?: string; clienteName?: string } };

const xml = (s: string) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]!));

function paths(shape: Shape): { rings: Point[][]; closed: boolean }[] {
  switch (shape.type) {
    case "Point": return [{ rings: [[shape.coordinates]], closed: false }];
    case "MultiPoint": return shape.coordinates.map((p: Point) => ({ rings: [[p]], closed: false }));
    case "LineString": return [{ rings: [shape.coordinates], closed: false }];
    case "MultiLineString": return shape.coordinates.map((l: Point[]) => ({ rings: [l], closed: false }));
    case "Polygon": return [{ rings: shape.coordinates, closed: true }];
    case "MultiPolygon": return shape.coordinates.map((r: Point[][]) => ({ rings: r, closed: true }));
    default: return [];
  }
}

/** Projeção UTM (SIRGAS2000/GRS80) da zona que contém o centro das feições. */
function utmFor(layers: RenderLayer[]) {
  let sumLon = 0, sumLat = 0, count = 0, south = false;
  for (const layer of layers) for (const feature of layer.layerData.features) for (const part of paths(feature.geometry)) {
    for (const ring of part.rings) for (const [lon, lat] of ring) {
      sumLon += lon; sumLat += lat; count++; if (lat < 0) south = true;
    }
  }
  if (!count) throw new Error("Nenhuma coordenada para enquadrar a folha.");
  const lon = sumLon / count;
  const zone = Math.min(60, Math.max(1, Math.floor((lon + 180) / 6) + 1));
  const epsg = (sumLat / count) < 0 ? 31978 + zone - 17 : 31960 + zone; // referência informativa
  const projection = proj4("EPSG:4326", `+proj=utm +zone=${zone}${south ? " +south" : ""} +ellps=GRS80 +units=m +no_defs`);
  return { projection, zone, south, epsg };
}

// Estados do IBGE (para os quadros de situação). Vazio se os dados não estiverem
// no servidor (ARQUEO_IBGE_DATA_DIR ou <app>/data/ibge) — os insets degradam.
let estadosCache: { geometry: Shape }[] | null = null;
function studioEstados(): { geometry: Shape }[] {
  if (estadosCache) return estadosCache;
  const dir = process.env.ARQUEO_IBGE_DATA_DIR?.trim() || nodePath.resolve(process.cwd(), "data/ibge");
  const file = nodePath.join(dir, "estados.geojson");
  if (!existsSync(file)) { estadosCache = []; return estadosCache; }
  try {
    const data = JSON.parse(readFileSync(file, "utf8"));
    estadosCache = (data.features ?? []).map((f: any) => ({ geometry: f.geometry }));
  } catch { estadosCache = []; }
  return estadosCache!;
}
const brazilProjection = proj4("EPSG:4326", "+proj=lcc +lat_1=-5 +lat_2=-25 +lat_0=-14 +lon_0=-54 +ellps=GRS80 +units=m +no_defs");

// Geometria de um quadro de situação (encarte): centro/escala em unidades da
// projeção, usada tanto no render quanto na busca do mapa-base, para que a
// imagem Esri do encarte fique alinhada ao desenho dos limites/rota.
function overviewGeom(proj: any, box: { w: number; h: number }, bbox: [number, number, number, number], factor: number) {
  const [w, s, e, nth] = bbox;
  const corners = ([[w, s], [w, nth], [e, s], [e, nth]] as Point[]).map((p) => proj.forward(p) as Point);
  const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
  const left = Math.min(...xs), right = Math.max(...xs), bottom = Math.min(...ys), top = Math.max(...ys);
  const headingH = Math.min(7, box.h * 0.2), height = box.h - headingH;
  const scaleOv = Math.max(1, Math.ceil(Math.max((right - left) / box.w, (top - bottom) / height) * 1080 / factor));
  return { cx: (left + right) / 2, cy: (bottom + top) / 2, scaleOv, headingH, height };
}

function lonLatBounds(layers: RenderLayer[]) {
  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
  for (const layer of layers) for (const feature of layer.layerData.features) for (const part of paths(feature.geometry)) {
    for (const ring of part.rings) for (const [lon, lat] of ring) {
      west = Math.min(west, lon); east = Math.max(east, lon); south = Math.min(south, lat); north = Math.max(north, lat);
    }
  }
  return { west, south, east, north, lon: (west + east) / 2, lat: (south + north) / 2 };
}

function extent(projection: any, layers: RenderLayer[]) {
  let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
  for (const layer of layers) for (const feature of layer.layerData.features) for (const part of paths(feature.geometry)) {
    for (const ring of part.rings) for (const point of ring) {
      const [x, y] = projection.forward(point);
      left = Math.min(left, x); right = Math.max(right, x);
      bottom = Math.min(bottom, y); top = Math.max(top, y);
    }
  }
  if (!Number.isFinite(left)) throw new Error("Nenhuma coordenada para enquadrar a folha.");
  return { left, right, bottom, top };
}

function mapView(projection: any, layers: RenderLayer[], frame: Layout["principal"], options: RenderOptions) {
  const { left, right, bottom, top } = extent(projection, layers);
  const factor = paperFactor(options.paper ?? "A2");
  const scale = options.scale ?? Math.max(1000, Math.ceil(Math.max((right - left) / frame.w, (top - bottom) / frame.h) * 1.1 / (50 * factor)) * 50000);
  const center: Point = [(left + right) / 2, (bottom + top) / 2];
  return { center, scale };
}

/**
 * C32 — Revisão técnica calculada pela geometria (não é checklist visual).
 * CRS, extensão métrica das feições, escala efetiva e, principalmente, se o
 * conteúdo cabe no quadro principal na escala escolhida (aviso de corte).
 * Usa exatamente os mesmos helpers do render, então os números batem com a
 * prancha. Retorna null quando não há coordenada para enquadrar.
 */
export type PranchaReview = {
  crs: string; epsg: number; zone: number; south: boolean;
  scale: number; auto: boolean;
  extentWidthM: number; extentHeightM: number;
  frameWidthM: number; frameHeightM: number;
  clipped: boolean;
};
export function reviewPrancha(layers: RenderLayer[], options: RenderOptions = {}): PranchaReview | null {
  if (!layers.length) return null;
  try {
    const { projection, zone, south, epsg } = utmFor(layers);
    const { left, right, bottom, top } = extent(projection, layers);
    const paper = options.paper ?? "A2";
    const factor = paperFactor(paper);
    const layout = options.layout ?? (options.orientation === "portrait" ? portraitLayout : defaultLayout);
    const frame = layout.principal;
    const { scale } = options.sheet ?? mapView(projection, layers, frame, options);
    const step = scale * factor / mm; // metros no terreno por mm de folha
    const frameWidthM = frame.w * step;
    const frameHeightM = frame.h * step;
    const extentWidthM = right - left;
    const extentHeightM = top - bottom;
    const clipped = extentWidthM > frameWidthM + 1 || extentHeightM > frameHeightM + 1;
    return {
      crs: `SIRGAS 2000 / UTM ${zone}${south ? "S" : "N"}`, epsg, zone, south,
      scale: Math.round(scale), auto: options.scale == null,
      extentWidthM, extentHeightM, frameWidthM, frameHeightM, clipped,
    };
  } catch {
    return null;
  }
}

export function renderPrancha(layers: RenderLayer[], asPdf: boolean, options: RenderOptions = {}): string | Buffer {
  if (!layers.length) throw new Error("Ative ao menos uma camada do projeto.");
  const portrait = options.orientation === "portrait";
  const layout = options.layout ?? (portrait ? portraitLayout : defaultLayout);
  const frame = layout.principal;
  const paper = options.paper ?? "A2";
  const factor = paperFactor(paper);
  const [paperWidth, paperHeight] = paperSize(paper, options.orientation);
  const pageWidth = portrait ? 420 : 594, pageHeight = portrait ? 594 : 420;

  const { projection, zone, south } = utmFor(layers);
  const pdf = asPdf ? (options.document ?? new jsPDF({ orientation: options.orientation ?? "landscape", unit: "mm", format: paperSize(paper, options.orientation), compress: true, precision: 6 })) : null;
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${paperWidth / factor} ${paperHeight / factor}" width="${paperWidth}mm" height="${paperHeight}mm" font-family="Arial, sans-serif">`];
  let clipId = 0;

  const rect = (x: number, y: number, w: number, h: number, fill = "none", stroke = ink) => {
    if (pdf) {
      pdf.setLineWidth(.24 * factor).setDrawColor(stroke === "none" ? fill : stroke);
      if (fill !== "none") pdf.setFillColor(fill);
      pdf.rect(x * factor, y * factor, w * factor, h * factor, fill === "none" ? "S" : stroke === "none" ? "F" : "FD");
    } else svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".24"/>`);
  };
  const label = (x: number, y: number, value: string, size = 3.5, bold = false, center = false) => {
    if (pdf) pdf.setTextColor(ink).setFont("helvetica", bold ? "bold" : "normal").setFontSize(size * factor * 72 / 25.4).text(value, x * factor, y * factor, { align: center ? "center" : "left" });
    else svg.push(`<text x="${x}" y="${y}" fill="${ink}" font-size="${size}" font-weight="${bold ? 700 : 400}" text-anchor="${center ? "middle" : "start"}">${xml(value)}</text>`);
  };
  const path = (rings: Point[][], closed: boolean, stroke: string, fill = "none", width = .35, opacity = 1) => {
    if (pdf) {
      if (opacity < 1) pdf.saveGraphicsState().setGState(new pdf.GState({ opacity }));
      pdf.setLineWidth(width * factor).setDrawColor(stroke);
      if (fill !== "none") pdf.setFillColor(fill);
      pdf.path(rings.flatMap((ring) => [
        ...ring.map(([x, y], i) => ({ op: i ? "l" : "m", c: [x * factor, y * factor] })),
        ...(closed ? [{ op: "h", c: [] }] : []),
      ]));
      if (fill === "none") pdf.stroke(); else pdf.fillStrokeEvenOdd();
      if (opacity < 1) pdf.restoreGraphicsState();
    } else {
      const d = rings.map((r) => r.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(3)},${y.toFixed(3)}`).join("") + (closed ? "Z" : "")).join("");
      svg.push(`<path d="${d}" fill="${fill}" fill-opacity="${opacity}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${width}"/>`);
    }
  };
  const line = (x: number, y: number, x2: number, y2: number, color = ink, width = .24) => path([[[x, y], [x2, y2]]], false, color, "none", width);
  const clip = (x: number, y: number, w: number, h: number, draw: () => void) => {
    if (pdf) pdf.saveGraphicsState().rect(x * factor, y * factor, w * factor, h * factor, null).clip().discardPath();
    else { const id = "clip" + ++clipId; svg.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`); }
    draw();
    if (pdf) pdf.restoreGraphicsState(); else svg.push("</g>");
  };
  const drawFeatures = (features: Feature[], project: (p: Point) => Point, stroke: string, fill = "none", width = .25, opacity = 1,
    point?: { symbol?: StudioSymbol; sizeMm?: number; fill?: string }) => {
    const radius = Math.max(.3, (point?.sizeMm ?? 1.1) / 2);
    const pointFill = point?.fill ?? stroke;
    for (const feature of features) for (const part of paths(feature.geometry)) {
      const projected = part.rings.map((ring) => ring.map(project));
      if (!part.closed && projected[0].length === 1) {
        const [x, y] = projected[0][0];
        if (point?.symbol) {
          // Símbolo geométrico escalado (D09): preenchido com contorno fino.
          const ring = studioSymbolPoints(point.symbol).map(([px, py]) => [x + px * radius, y + py * radius] as Point);
          path([ring], true, stroke, pointFill, Math.max(.12, width * .6), 1);
        } else if (pdf) pdf.setFillColor(pointFill).circle(x * factor, y * factor, radius * factor, "F");
        else svg.push(`<circle cx="${x}" cy="${y}" r="${radius}" fill="${pointFill}"/>`);
      } else if (projected[0].length > 1) {
        path(projected, part.closed, stroke, part.closed ? fill : "none", width, part.closed ? opacity : 1);
      }
    }
  };

  const { center: [midX, midY], scale } = options.sheet ?? mapView(projection, layers, frame, options);
  const step = scale * factor / mm;
  const grid = ([e, n]: Point): Point => [frame.x + frame.w / 2 + (e - midX) / step, frame.y + frame.h / 2 - (n - midY) / step];
  const main = (p: Point): Point => grid(projection.forward(p));

  const layerFill = (layer: RenderLayer) => {
    const style = layer.defaultStyle;
    if (!style?.color || style.fillOpacity === 0) return "none";
    const opacity = style.fillOpacity ?? .18;
    return "#" + [1, 3, 5].map((i) => Math.round(255 * (1 - opacity) + parseInt(style.color!.slice(i, i + 2), 16) * opacity).toString(16).padStart(2, "0")).join("");
  };

  // D09 — estilo efetivo do produto por camada: override do estilo compartilhado,
  // mantendo compatibilidade (campos ausentes caem no defaultStyle da camada).
  const resolveStyle = (layer: RenderLayer) => {
    const product = (layer.id != null ? options.styles?.[layer.id] : undefined) ?? {};
    const stroke = product.color ?? layer.defaultStyle?.color ?? "#1d4ed8";
    const width = product.widthMm ?? (layer.defaultStyle?.weight ? layer.defaultStyle.weight * .16 : .32);
    // Preenchimento: cor independente do contorno quando informada; senão, o
    // preenchimento derivado do estilo compartilhado (mistura com branco).
    const fill = product.fillColor ?? layerFill(layer);
    const opacity = product.fillColor != null
      ? (product.fillOpacity ?? .3)
      : (product.fillOpacity ?? layer.defaultStyle?.fillOpacity ?? 1);
    return { stroke, width, fill, opacity, symbol: product.symbol, sizeMm: product.sizeMm, pointFill: product.fillColor };
  };

  // Moldura e cabeçalho
  rect(0, 0, pageWidth, pageHeight, "#ffffff", "none");
  rect(20, 10, pageWidth - 30, pageHeight - 20);
  line(20, 26, pageWidth - 10, 26);
  if (portrait) { line(20, 428, 410, 428); line(202, 428, 202, 584); } else { line(474, 10, 474, 410); label(529, 20, "IDENTIFICAÇÃO", 4.3, true, true); }
  const heading = options.title || "Mapa de localização";
  label(portrait ? 215 : 247, 20.5, heading, Math.min(5.6, (portrait ? 370 : 440) / (heading.length * .62)), true, true);

  const baseImage = (url: string, x: number, y: number, w: number, h: number) => {
    if (pdf) pdf.addImage(url, "PNG", x * factor, y * factor, w * factor, h * factor);
    else svg.push(`<image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`);
  };

  // Mapa principal
  rect(frame.x, frame.y, frame.w, frame.h, backgroundFill(options.background));
  clip(frame.x, frame.y, frame.w, frame.h, () => {
    if (options.baseImages?.principal) baseImage(options.baseImages.principal, frame.x, frame.y, frame.w, frame.h);
    // Halo claro sob as feições: realça linhas/pontos/limites sobre qualquer
    // fundo (base Esri ou tom cartográfico), melhorando muito a legibilidade.
    // Traço do mapa principal bem visível: piso de espessura maior para as
    // feições (linhas/limites) se destacarem sobre a base, com halo branco largo.
    const mainWidth = (s: ReturnType<typeof resolveStyle>) => Math.max(s.width, .9);
    for (const layer of layers) {
      const s = resolveStyle(layer);
      drawFeatures(layer.layerData.features, main, "#ffffff", "none", mainWidth(s) + 1.1, .9,
        { symbol: s.symbol, sizeMm: (s.sizeMm ?? 1.1) + .7, fill: "#ffffff" });
    }
    for (const layer of layers) {
      const s = resolveStyle(layer);
      drawFeatures(layer.layerData.features, main, s.stroke, s.fill, mainWidth(s), s.opacity,
        { symbol: s.symbol, sizeMm: s.sizeMm, fill: s.pointFill });
    }
  });

  // Grade UTM
  const requestedGrid = options.grid ?? 25000;
  const gridStep = requestedGrid * Math.max(1, Math.ceil(step * 8 / requestedGrid));
  for (let e = Math.ceil((midX - frame.w * step / 2) / gridStep) * gridStep; e <= midX + frame.w * step / 2; e += gridStep) {
    const [x] = grid([e, midY]); line(x, frame.y, x, frame.y + frame.h, "#90978f", .1); label(x, frame.y - 1.2, String(e), 2.6, false, true);
  }
  for (let n = Math.ceil((midY - frame.h * step / 2) / gridStep) * gridStep; n <= midY + frame.h * step / 2; n += gridStep) {
    const [, y] = grid([midX, n]); line(frame.x, y, frame.x + frame.w, y, "#90978f", .1); label(frame.x + 1, y - 1, String(n), 2.6);
  }
  // Quadrinhos das folhas (mapa índice do atlas)
  for (const fp of options.index ?? []) {
    const [fx, fy] = grid(fp.center), ratio = fp.scale / scale;
    rect(fx - frame.w * ratio / 2, fy - frame.h * ratio / 2, frame.w * ratio, frame.h * ratio, "none", "#1d4ed8");
    if ((options.index!.length <= 24) || (fp.number ?? 0) % 5 === 0) label(fx, fy - 2, String(fp.number ?? ""), options.index!.length <= 24 ? 4 : 2.8, true, true);
  }
  rect(frame.x, frame.y, frame.w, frame.h);

  // Norte (aponta para o norte geográfico projetado)
  const [lon, lat] = projection.inverse([midX, midY]);
  const north = grid(projection.forward([lon, lat + .1]));
  const direction = Math.atan2(north[0] - (frame.x + frame.w / 2), -(north[1] - (frame.y + frame.h / 2)));
  const { x: northX, y: northY, w: northW, h: northH } = layout.norte;
  const nx = northX + northW / 2, ny = northY + northH * .8;
  const tip: Point = [nx + Math.sin(direction) * northH * .5, ny - Math.cos(direction) * northH * .5];
  path([[[nx - northW * .15, ny], tip, [nx + northW * .15, ny], [nx, ny - northH * .1]]], true, ink, ink, .2);
  label(tip[0], tip[1] - 1, "N", Math.min(northH * .22, northW * .4), true, true);

  // Quadros de situação (nacional e regional)
  const features = layers.flatMap((l) => l.layerData.features);
  const lonLat = lonLatBounds(layers);
  const states = studioEstados();
  const padLon = Math.max(0.6, (lonLat.east - lonLat.west) * 0.6);
  const padLat = Math.max(0.6, (lonLat.north - lonLat.south) * 0.6);
  const drawOverview = (heading2: string, box: Layout["brasil"], national: boolean, baseImg?: string) => {
    if (!box) return;
    const proj = national ? brazilProjection : projection;
    const bbox: [number, number, number, number] = national
      ? [-74, -34, -34, 6]
      : [lonLat.west - padLon, lonLat.south - padLat, lonLat.east + padLon, lonLat.north + padLat];
    const { cx, cy, scaleOv, headingH, height } = overviewGeom(proj, box, bbox, factor);
    const headTop = box.y + headingH;
    const project = ([lo, la]: Point): Point => {
      const [px, py] = proj.forward([lo, la]);
      return [box.x + box.w / 2 + (px - cx) * 1000 / (scaleOv * factor), headTop + height / 2 - (py - cy) * 1000 / (scaleOv * factor)];
    };
    rect(box.x, box.y, box.w, box.h, "#ffffff");
    label(box.x + 1, box.y + headingH * 0.72, `${heading2} · 1:${scaleOv.toLocaleString("pt-BR")}`, Math.min(3.2, box.w / Math.max(8, heading2.length * 0.58), headingH * 0.7), true);
    rect(box.x, headTop, box.w, height, "#eef3f4");
    clip(box.x, headTop, box.w, height, () => {
      // Mapa real por trás do encarte (topográfico); sobre ele, só o contorno
      // dos limites. Sem imagem (VPS sem internet), mantém o preenchimento claro.
      if (baseImg) baseImage(baseImg, box.x, headTop, box.w, height);
      if (states.length) drawFeatures(states as unknown as Feature[], project, baseImg ? "#5b6b7a" : "#a5aaa0", baseImg ? "none" : "#f3f0e7", baseImg ? 0.1 : 0.13);
      if (national) {
        const [mx, my] = project([lonLat.lon, lonLat.lat]);
        rect(mx - 1.6, my - 1.6, 3.2, 3.2, "#ffffff", "none");
        rect(mx - 1.1, my - 1.1, 2.2, 2.2, "#d21f2b", "none");
      } else {
        drawFeatures(features, project, "#ffffff", "none", 1.3, .9);
        drawFeatures(features, project, "#d21f2b", "none", .7);
      }
    });
    rect(box.x, headTop, box.w, height);
  };
  drawOverview("Brasil", layout.brasil, true, options.baseImages?.brasil);
  drawOverview("Região do empreendimento", layout.regional, false, options.baseImages?.regional);

  // Legenda
  const legend = layout.legenda, rowHeight = legend.h / (layers.length + 1);
  const lx = legend.x + legend.w * .025, symbol = legend.w * .07;
  rect(legend.x, legend.y, legend.w, legend.h, "#ffffff");
  label(lx, legend.y + rowHeight * .75, "Legenda", Math.min(4, rowHeight * .65, legend.w / 12), true);
  layers.slice().reverse().forEach((layer, i) => {
    const name = layer.name.replace(/\.geojson$/i, ""), y = legend.y + (i + 1.75) * rowHeight;
    const s = resolveStyle(layer);
    // Classificação por predominância: evita amostra retangular para uma camada
    // essencialmente de linhas/pontos (revisão de simbologia pedida no relatório).
    const types = layer.layerData.features.map((f) => f.geometry.type);
    const hasPolygon = types.some((t) => /Polygon$/.test(t));
    const allPoint = types.length > 0 && types.every((t) => /Point$/.test(t));
    const allLine = types.length > 0 && types.every((t) => /LineString$/.test(t));
    if (allPoint) {
      const cx = lx + symbol / 2, cy = y - rowHeight * .22, r = Math.min(.9, rowHeight * .17);
      if (s.symbol) {
        const ring = studioSymbolPoints(s.symbol).map(([px, py]) => [cx + px * r, cy + py * r] as Point);
        path([ring], true, s.stroke, s.pointFill ?? s.stroke, .12, 1);
      } else if (pdf) pdf.setFillColor(s.pointFill ?? s.stroke).circle(cx * factor, cy * factor, r * factor, "F");
      else svg.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.pointFill ?? s.stroke}"/>`);
    } else if (allLine || !hasPolygon) {
      line(lx, y - 1, lx + symbol, y - 1, s.stroke, Math.max(.3, s.width * 2));
    } else {
      const top = y - rowHeight * .35, bottom = top + rowHeight * .38;
      path([[[lx, top], [lx + symbol, top], [lx + symbol, bottom], [lx, bottom]]], true, s.stroke, s.fill, .24, s.opacity);
    }
    label(lx + symbol + legend.w * .03, y, name, Math.min(3.5, rowHeight * .65, legend.w * .84 / (name.length * .62)));
  });

  // Bloco de identificação (referência, escala, folha, fontes)
  const detailX = portrait ? 211 : 479;
  const detailY = portrait ? 436 : 277;
  const detail = (y: number, value: string, size?: number, bold?: boolean) => label(detailX, detailY + y - 277, value, size, bold);
  detail(277, "Referência geodésica", 4, true);
  detail(285, `SIRGAS2000 / UTM ${zone}${south ? "S" : "N"}`);
  detail(291, "Grade em metros", 3);
  detail(303, "Escala do mapa principal", 4, true);
  const distance = Math.min(20000, 10 ** Math.floor(Math.log10(step * 75))), bar = distance / step;
  for (let i = 0; i < 4; i++) rect(detailX + i * bar / 4, detailY + 31, bar / 4, 2, i % 2 ? "#ffffff" : ink);
  detail(315, "0", 2.8);
  label(detailX + bar, detailY + 38, distance >= 1000 ? `${distance / 1000} km` : `${distance} m`, 2.8, false, true);
  detail(321, "1:" + scale.toLocaleString("pt-BR"), 3.5, true);
  if (options.sheet?.number !== undefined) {
    detail(333, "Identificação da folha", 4, true);
    detail(341, options.sheet.number === 0 ? `Mapa índice · ${paper}` : `Folha ${paper} · ${String(options.sheet.number).padStart(2, "0")}/${String(options.sheet.total ?? 1).padStart(2, "0")}`);
  }
  detail(345, "Fontes", 4, true);
  detail(353, "Camadas do projeto", 3.25);

  // Marcas da folha (identidade visual) — logo da empresa e do cliente.
  let markY = 362;
  const drawMark = (image: string | undefined, name: string | undefined, caption: string) => {
    if (!image) return;
    detail(markY, caption + (name ? " · " + name : ""), 3.25, true);
    baseImage(image, detailX, detailY + (markY + 3) - 277, 34, 11);
    markY += 22;
  };
  drawMark(options.marks?.empresaImage, options.marks?.empresaName, "Empresa");
  drawMark(options.marks?.clienteImage, options.marks?.clienteName, "Cliente");

  if (options.document) return "";
  return pdf ? Buffer.from(pdf.output("arraybuffer")) : svg.join("") + "</svg>";
}

// ── Atlas multipágina ───────────────────────────────────────────────────────

/** Calcula as folhas (centros em UTM) para cobrir a extensão por colunas×linhas. */
export function planSheets(layers: RenderLayer[], columns: number, rows: number, overlap: number, grid: number, options: RenderOptions = {}): Sheet[] {
  const portrait = options.orientation === "portrait";
  const frame = (options.layout ?? (portrait ? portraitLayout : defaultLayout)).principal;
  if (![columns, rows].every((n) => Number.isInteger(n) && n >= 1 && n <= 8) || columns * rows > 24 ||
    !Number.isFinite(overlap) || overlap < 0 || overlap > 30 || !Number.isInteger(grid) || grid < 1000 || grid > 50000) {
    throw new Error("Grade de atlas inválida (até 24 folhas, sobreposição 0–30%, grade 1–50 km).");
  }
  const { projection } = utmFor(layers);
  const { left, right, bottom, top } = extent(projection, layers);
  const factor = paperFactor(options.paper ?? "A2");
  const fraction = 1 - overlap / 100;
  const width = right - left, height = top - bottom;
  const scale = options.scale ?? Math.max(1000, Math.ceil(Math.max(
    width / (frame.w * (1 + (columns - 1) * fraction)), height / (frame.h * (1 + (rows - 1) * fraction))) * 1.05 / (25 * factor)) * 25000);
  const cx = (left + right) / 2, cy = (bottom + top) / 2;
  const sheets: Sheet[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    sheets.push({
      center: [cx + (col - (columns - 1) / 2) * frame.w * scale * factor / 1000 * fraction,
        cy - (row - (rows - 1) / 2) * frame.h * scale * factor / 1000 * fraction],
      scale, number: row * columns + col + 1, total: rows * columns, grid,
    });
  }
  return sheets;
}

// ── Atlas por corredor (D11) ────────────────────────────────────────────────

const isLineGeometry = (type: string) => type === "LineString" || type === "MultiLineString";

/** Linhas do eixo (ADA/diretriz): camada designada ou, na ausência, a camada
 *  linear de maior extensão entre as escolhidas. Evita IDs fixos. */
function corridorAxisLines(layers: RenderLayer[], axisLayerId?: number): Point[][] {
  const linesOf = (layer: RenderLayer): Point[][] =>
    layer.layerData.features.flatMap((feature) => {
      if (feature.geometry.type === "LineString") return [feature.geometry.coordinates as Point[]];
      if (feature.geometry.type === "MultiLineString") return feature.geometry.coordinates as Point[][];
      return [];
    });
  let chosen = axisLayerId != null ? layers.find((l) => l.id === axisLayerId) : undefined;
  if (chosen && !chosen.layerData.features.some((f) => isLineGeometry(f.geometry.type))) {
    throw new Error("A camada escolhida como eixo não contém linhas.");
  }
  if (!chosen) {
    const lineLayers = layers.filter((l) => l.layerData.features.length && l.layerData.features.every((f) => isLineGeometry(f.geometry.type)));
    const lengthOf = (layer: RenderLayer) => linesOf(layer).reduce((sum, line) => {
      let d = 0; for (let i = 1; i < line.length; i++) d += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      return sum + d;
    }, 0);
    chosen = lineLayers.sort((a, b) => lengthOf(b) - lengthOf(a))[0];
  }
  if (!chosen) throw new Error("Selecione uma camada de diretriz linear (eixo) para o atlas por corredor.");
  const lines = linesOf(chosen).filter((line) => line.length >= 2);
  if (!lines.length) throw new Error("A camada do eixo não contém linhas utilizáveis.");
  return lines;
}

/**
 * Folhas ao longo do eixo projetado, por comprimento acumulado. Cada folha cobre
 * um comprimento igual ao seu lado menor (folhas north-up; curvas ficam dentro do
 * quadro). Escala inicial 1:4500 (linearAtlasScale), ajustável por options.scale.
 */
export function planCorridorSheets(layers: RenderLayer[], overlap: number, grid: number, options: RenderOptions & { axisLayerId?: number } = {}): Sheet[] {
  if (!Number.isFinite(overlap) || overlap < 0 || overlap > 30 || !Number.isInteger(grid) || grid < 1000 || grid > 50000) {
    throw new Error("Confira a sobreposição (0–30%) e a grade UTM (1–50 km).");
  }
  const { projection } = utmFor(layers);
  const lines = corridorAxisLines(layers, options.axisLayerId);
  const frame = (options.layout ?? (options.orientation === "portrait" ? portraitLayout : defaultLayout)).principal;
  const factor = paperFactor(options.paper ?? "A2");
  const scale = options.scale ?? linearAtlasScale;
  const coverage = Math.min(frame.w, frame.h) * scale * factor / 1000; // metros no terreno por folha
  if (!(coverage > 0)) throw new Error("Escala inválida para o corredor.");

  const perLine = lines.map((line) => {
    const points = line.map((p) => projection.forward(p) as Point);
    const distances = [0];
    for (let i = 1; i < points.length; i++) distances.push(distances[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const length = distances.at(-1) ?? 0;
    if (!length) return [] as Sheet[];
    const total = 1 + Math.ceil(Math.max(0, length - coverage) / (coverage * (1 - overlap / 100)));
    return Array.from({ length: total }, (_, i): Sheet => {
      const target = total === 1 ? length / 2 : coverage / 2 + i * (length - coverage) / (total - 1);
      const end = Math.max(1, distances.findIndex((d) => d >= target));
      const ratio = (target - distances[end - 1]) / Math.max(1e-9, distances[end] - distances[end - 1]);
      const center = points[end - 1].map((value, k) => value + ratio * (points[end][k] - value)) as Point;
      return { center, scale, grid };
    });
  });
  const sheets = perLine.flat();
  if (!sheets.length) throw new Error("O eixo precisa ter extensão maior que zero.");
  if (sheets.length > 480) throw new Error("Aumente o denominador da escala para gerar até 480 folhas.");
  return sheets.map((sheet, index) => ({ ...sheet, number: index + 1, total: sheets.length }));
}

/** PDF do atlas por corredor: mapa índice (com a sequência de folhas) + uma
 *  folha de detalhe por trecho do eixo, seguindo a ADA. */
export function renderCorridorAtlas(layers: RenderLayer[], overlap: number, grid: number, options: RenderOptions & { axisLayerId?: number } = {}): Buffer {
  if (!layers.length) throw new Error("Ative ao menos uma camada do projeto.");
  const sheets = planCorridorSheets(layers, overlap, grid, options);
  const frame = (options.layout ?? (options.orientation === "portrait" ? portraitLayout : defaultLayout)).principal;
  const factor = paperFactor(options.paper ?? "A2");
  const west = Math.min(...sheets.map((s) => s.center[0])), east = Math.max(...sheets.map((s) => s.center[0]));
  const south = Math.min(...sheets.map((s) => s.center[1])), north = Math.max(...sheets.map((s) => s.center[1]));
  const detail = sheets[0].scale;
  const indexScale = Math.max(1000, Math.ceil(Math.max((east - west) / (frame.w * factor) + detail / 1000, (north - south) / (frame.h * factor) + detail / 1000) * 1.12 / 25) * 25000);
  const doc = new jsPDF({ orientation: options.orientation ?? "landscape", unit: "mm", format: paperSize(options.paper ?? "A2", options.orientation), compress: true, precision: 6 });
  // Índice renumera as folhas de detalhe a partir de 1/N para a sequência.
  const indexed = sheets.map((s, i) => ({ ...s, number: i + 1, total: sheets.length }));
  const index: Sheet = { center: [(west + east) / 2, (north + south) / 2], scale: indexScale, number: 0, total: sheets.length, grid: grid };
  renderPrancha(layers, true, { ...options, document: doc, sheet: index, index: indexed, title: (options.title || "Atlas por corredor") + " · mapa índice" });
  for (const sheet of indexed) {
    doc.addPage(paperSize(options.paper ?? "A2", options.orientation), options.orientation ?? "landscape");
    renderPrancha(layers, true, { ...options, document: doc, sheet });
  }
  return Buffer.from(doc.output("arraybuffer"));
}

/** PDF do atlas: mapa índice + uma folha de detalhe por quadro. */
export function renderAtlas(layers: RenderLayer[], columns: number, rows: number, overlap: number, grid: number, options: RenderOptions = {}): Buffer {
  if (!layers.length) throw new Error("Ative ao menos uma camada do projeto.");
  const sheets = planSheets(layers, columns, rows, overlap, grid, options);
  const factor = paperFactor(options.paper ?? "A2");
  const portrait = options.orientation === "portrait";
  const frame = (options.layout ?? (portrait ? portraitLayout : defaultLayout)).principal;
  const [west, north] = sheets[0].center;
  const [east, south] = sheets.at(-1)!.center;
  const required = sheets[0].scale + 1000 * Math.max((east - west) / (frame.w * factor), (north - south) / (frame.h * factor));
  const doc = new jsPDF({ orientation: options.orientation ?? "landscape", unit: "mm", format: paperSize(options.paper ?? "A2", options.orientation), compress: true, precision: 6 });
  const index: Sheet = { center: [(west + east) / 2, (north + south) / 2], scale: Math.max(1000, Math.ceil(required * 1.08 / 25000) * 25000), number: 0, total: sheets.length, grid };
  renderPrancha(layers, true, { ...options, document: doc, sheet: index, index: sheets, title: (options.title || "Atlas") + " · mapa índice" });
  for (const sheet of sheets) {
    doc.addPage(paperSize(options.paper ?? "A2", options.orientation), options.orientation ?? "landscape");
    renderPrancha(layers, true, { ...options, document: doc, sheet });
  }
  return Buffer.from(doc.output("arraybuffer"));
}

// ── Bases Esri (fundo de satélite/cinza do mapa principal) ──────────────────

const esriServices = {
  "esri-imagery": "World_Imagery",
  "esri-light-gray": "Canvas/World_Light_Gray_Base",
  "esri-dark-gray": "Canvas/World_Dark_Gray_Base",
} as const;

/**
 * Mapa-base (serviço ArcGIS Online) a usar como imagem de fundo do quadro
 * principal, por opção de fundo. Os fundos LOCAIS "Cartográfico" e "Cinza
 * claro" passam a trazer um mapa REAL (território, vias, cidades) — antes
 * eram apenas um retângulo colorido sem geografia nenhuma. "Branco" e
 * "Sem base" seguem sem imagem (só o tom/limites). Se a busca falhar
 * (ex.: VPS sem internet), cai no tom de fundo de backgroundFill().
 */
function baseServicePath(bg?: string): string | null {
  switch (bg) {
    case "esri-imagery": return esriServices["esri-imagery"];
    case "esri-light-gray": return esriServices["esri-light-gray"];
    case "esri-dark-gray": return esriServices["esri-dark-gray"];
    case "cartografico": return "World_Topo_Map";          // topográfico: relevo, vias, cidades
    case "claro": return esriServices["esri-light-gray"];  // base cartográfica clara
    default: return null;                                   // branco / nenhum: sem imagem
  }
}
const esriCache = new Map<string, Promise<string>>();

/**
 * Imagem Esri (ArcGIS Online) que cobre o quadro principal, em WebMercator,
 * para preencher a moldura como fundo. Com cache e timeout; sem reprojeção
 * pixel-a-pixel (aproximação aceitável no tamanho de um quadro).
 */
async function esriImage(service: string, projection: any, center: Point, widthM: number, heightM: number, pixels: number): Promise<string> {
  const key = JSON.stringify([service, center.map((v) => Math.round(v)), Math.round(widthM), Math.round(heightM), pixels]);
  const cached = esriCache.get(key);
  if (cached) return cached;
  const pending = (async () => {
    const mercator = proj4("EPSG:4326", "EPSG:3857");
    const samples: Point[] = [];
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
      const lonlat = projection.inverse([center[0] + (i / 8 - .5) * widthM, center[1] + (j / 8 - .5) * heightM]);
      samples.push(mercator.forward(lonlat) as Point);
    }
    const xs = samples.map((p) => p[0]), ys = samples.map((p) => p[1]);
    const west = Math.min(...xs), east = Math.max(...xs), south = Math.min(...ys), north = Math.max(...ys);
    const rows = Math.max(64, Math.round(pixels * (north - south) / (east - west)));
    const query = new URLSearchParams({ bbox: [west, south, east, north].join(","), bboxSR: "3857", imageSR: "3857", size: pixels + "," + rows, format: "png32", transparent: "true", f: "image" });
    const response = await fetch("https://server.arcgisonline.com/ArcGIS/rest/services/" + service + "/MapServer/export?" + query, { signal: AbortSignal.timeout(15000) });
    if (!response.ok || !response.headers.get("content-type")?.includes("image/png")) throw new Error("O mapa-base Esri está indisponível para esta folha.");
    return "data:image/png;base64," + Buffer.from(await response.arrayBuffer()).toString("base64");
  })();
  if (esriCache.size >= 40) esriCache.delete(esriCache.keys().next().value!);
  esriCache.set(key, pending);
  pending.catch(() => esriCache.delete(key));
  return pending;
}

/**
 * Mapas-base das imagens Esri: o quadro principal (quando o fundo é uma base
 * Esri) e SEMPRE os dois encartes de situação (nacional e regional), que
 * passam a trazer um mapa topográfico real em vez de um polígono bege vazio.
 * Cada busca é independente e tolerante a falha (VPS sem internet cai no
 * preenchimento claro). As falhas não derrubam as demais.
 */
export async function prepareBaseImages(layers: RenderLayer[], options: RenderOptions = {}): Promise<{ principal?: string; brasil?: string; regional?: string }> {
  const portrait = options.orientation === "portrait";
  const layout = options.layout ?? (portrait ? portraitLayout : defaultLayout);
  const { projection } = utmFor(layers);
  const factor = paperFactor(options.paper ?? "A2");
  const result: { principal?: string; brasil?: string; regional?: string } = {};

  const service = baseServicePath(options.background);
  if (service) {
    const frame = layout.principal;
    const { center, scale } = options.sheet ?? mapView(projection, layers, frame, options);
    try {
      result.principal = await esriImage(service, projection, center, frame.w * scale * factor / 1000, frame.h * scale * factor / 1000, 750);
    } catch { /* VPS sem internet: usa o tom de fundo */ }
  }

  // Encartes de situação: mapa topográfico real (ArcGIS), sempre.
  const lonLat = lonLatBounds(layers);
  const padLon = Math.max(0.6, (lonLat.east - lonLat.west) * 0.6);
  const padLat = Math.max(0.6, (lonLat.north - lonLat.south) * 0.6);
  const insetJobs: Array<["brasil" | "regional", any, Layout["brasil"], [number, number, number, number]]> = [
    ["brasil", brazilProjection, layout.brasil, [-74, -34, -34, 6]],
    ["regional", projection, layout.regional, [lonLat.west - padLon, lonLat.south - padLat, lonLat.east + padLon, lonLat.north + padLat]],
  ];
  await Promise.all(insetJobs.map(async ([key, proj, box, bbox]) => {
    if (!box) return;
    const g = overviewGeom(proj, box, bbox, factor);
    try {
      result[key] = await esriImage("World_Topo_Map", proj, [g.cx, g.cy], box.w * g.scaleOv * factor / 1000, g.height * g.scaleOv * factor / 1000, 420);
    } catch { /* encarte sem imagem: usa o preenchimento claro */ }
  }));

  return result;
}
