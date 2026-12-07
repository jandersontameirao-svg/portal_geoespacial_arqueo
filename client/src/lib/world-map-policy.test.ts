import { describe, expect, it } from "vitest";
import { worldMinZoom, WORLD_BOUNDS, WORLD_TILE_OPTIONS } from "./world-map-policy";

describe("single world, worldwide navigation", () => {
  it("disables repeated raster worlds without restricting countries", () => {
    expect(WORLD_TILE_OPTIONS.noWrap).toBe(true);
    expect(WORLD_TILE_OPTIONS.bounds).toEqual(WORLD_BOUNDS);
    expect(WORLD_BOUNDS).toEqual([[-85.05112878, -180], [85.05112878, 180]]);
  });
  it("covers the viewport width with one world (no repeated copies nor empty bands)", () => {
    for (const width of [320, 594, 1024, 2815, 4096]) {
      const zoom = worldMinZoom(width);
      // One world must be at least as wide as the viewport, so Leaflet never
      // paints neighbouring world copies to fill a gap at the minimum zoom.
      expect(256 * 2 ** zoom).toBeGreaterThanOrEqual(width);
      // ...and it is the smallest such zoom (one step out would not cover it).
      expect(256 * 2 ** (zoom - 1)).toBeLessThan(width);
    }
    expect(worldMinZoom(0)).toBe(0);
    expect(worldMinZoom(256)).toBe(0);
  });
});
