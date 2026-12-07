// Worldwide Web Mercator extent, not a Brazil-only restriction.
export const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-85.05112878, -180], [85.05112878, 180],
];
// Leaflet noWrap alone still requests out-of-world x indices on a wrapping CRS.
// Explicit tile bounds also prevent Esri's 'Map data not yet available' tiles.
export const WORLD_TILE_OPTIONS = { noWrap: true, bounds: WORLD_BOUNDS } as const;

// Fit a single world horizontally. Narrow neutral margins are intentional:
// rounding up would prevent seeing the whole world at the minimum zoom.
export function worldMinZoom(width: number): number {
  return Number.isFinite(width) && width > 256
    ? Math.floor(Math.log2(width / 256)) : 0;
}
