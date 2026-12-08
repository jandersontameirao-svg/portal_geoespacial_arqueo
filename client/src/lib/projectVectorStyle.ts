// Estilo compartilhado das camadas vetoriais do projeto (linhas/limites
// importados do KML/KMZ/SHP/GeoJSON) usado IGUAL no mapa do projeto
// (ProjectGeoWorkspace) e no mapa geral (GlobeViewer), para que os
// "tracejados" apareçam do mesmo jeito nos dois lugares.
import type { PathOptions } from "leaflet";

export type ProjectVectorDefaultStyle = {
  color?: string;
  weight?: number;
  fillOpacity?: number;
  // Permite que uma camada defina um padrão próprio; "none" força linha
  // contínua. Ausente => tracejado padrão.
  dashArray?: string | null;
} | null | undefined;

const DEFAULT_COLOR = "#2563eb";
const DEFAULT_WEIGHT = 2;
const DEFAULT_FILL_OPACITY = 0.2;
// Tracejado padrão (traço 6 px, lacuna 4 px) — convenção para linhas/limites.
const DEFAULT_DASH = "6 4";

function resolveDash(dashArray: string | null | undefined): string | undefined {
  if (dashArray == null) return DEFAULT_DASH;
  const value = String(dashArray).trim();
  if (value === "" || value.toLowerCase() === "none") return undefined;
  return value;
}

/**
 * Converte o defaultStyle persistido da camada no estilo Leaflet aplicado no
 * mapa. Mantém cor/espessura/preenchimento da simbologia e garante o tracejado.
 */
export function projectVectorPathStyle(
  defaultStyle: ProjectVectorDefaultStyle,
  extra?: { pane?: string },
): PathOptions {
  const style: PathOptions = {
    color: defaultStyle?.color ?? DEFAULT_COLOR,
    weight: defaultStyle?.weight ?? DEFAULT_WEIGHT,
    fillOpacity: defaultStyle?.fillOpacity ?? DEFAULT_FILL_OPACITY,
  };
  const dash = resolveDash(defaultStyle?.dashArray);
  if (dash) style.dashArray = dash;
  if (extra?.pane) style.pane = extra.pane;
  return style;
}
