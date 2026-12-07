// Worldwide Web Mercator extent, not a Brazil-only restriction.
export const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-85.05112878, -180], [85.05112878, 180],
];
// Leaflet noWrap alone still requests out-of-world x indices on a wrapping CRS.
// Explicit tile bounds also prevent Esri's 'Map data not yet available' tiles.
export const WORLD_TILE_OPTIONS = { noWrap: true, bounds: WORLD_BOUNDS } as const;

// Smallest zoom at which ONE world (256·2^z px) still covers the viewport width.
// Rounding up (ceil) is deliberate: a floor would leave the single world narrower
// than the viewport, so Leaflet paints neighbouring copies to fill the gap — the
// "mundos repetidos e faixas vazias" reported at minimum zoom. With ceil the world
// always fills the width (pan within one world), without ever restricting to Brazil.
export function worldMinZoom(width: number): number {
  return Number.isFinite(width) && width > 256
    ? Math.ceil(Math.log2(width / 256)) : 0;
}
