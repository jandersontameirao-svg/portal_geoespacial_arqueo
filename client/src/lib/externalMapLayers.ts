/**
 * Store leve (module-level) de "camadas externas" para exibir no MAPA PRINCIPAL
 * (GlobeViewer) geometrias abertas fora do fluxo de projeto — p.ex. um arquivo
 * do Acervo SharePoint. A página do Acervo empurra a camada aqui e navega para o
 * Início; o GlobeViewer lê este store e a desenha como overlay temporário.
 *
 * É estado de sessão (em memória). Como a navegação do app é SPA (wouter, sem
 * reload), a camada sobrevive à troca de rota. Um reload "duro" limpa — é uma
 * visualização temporária, não persistência.
 */
import type { GeoJsonObject } from "geojson";

export interface ExternalLayerBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface ExternalMapLayer {
  id: string;
  name: string;
  geojson: GeoJsonObject;
  bounds?: ExternalLayerBounds | null;
  crs?: string | null;
  /** Origem, para rótulo (ex.: "Acervo SharePoint"). */
  source?: string;
}

const MAX_LAYERS = 12;

let layers: ExternalMapLayer[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeExternalLayers(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/** Snapshot estável: só muda de referência quando a lista muda. */
export function getExternalLayers(): ExternalMapLayer[] {
  return layers;
}

export function addExternalLayer(layer: ExternalMapLayer): void {
  // Substitui se já houver mesmo id; limita o acúmulo.
  layers = [...layers.filter((l) => l.id !== layer.id), layer].slice(-MAX_LAYERS);
  emit();
}

export function removeExternalLayer(id: string): void {
  layers = layers.filter((l) => l.id !== id);
  emit();
}

export function clearExternalLayers(): void {
  if (layers.length === 0) return;
  layers = [];
  emit();
}
