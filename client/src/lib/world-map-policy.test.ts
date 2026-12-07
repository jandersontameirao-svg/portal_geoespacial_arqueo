import { describe, expect, it } from "vitest";
import { worldMinZoom, WORLD_BOUNDS, WORLD_TILE_OPTIONS } from "./world-map-policy";

describe("single world, worldwide navigation", () => {
  it("disables repeated raster worlds without restricting countries", () => {
    expect(WORLD_TILE_OPTIONS.noWrap).toBe(true);
    expect(WORLD_TILE_OPTIONS.bounds).toEqual(WORLD_BOUNDS);
    expect(WORLD_BOUNDS).toEqual([[-85.05112878, -180], [85.05112878, 180]]);
  });
  it("fits one world to narrow and wide windows", () => {
    for (const width of [320, 1024, 2815, 4096]) {
      const zoom = worldMinZoom(width);
      expect(256 * 2 ** zoom).toBeLessThanOrEqual(width);
      expect(256 * 2 ** (zoom + 1)).toBeGreaterThan(width);
    }
    expect(worldMinZoom(0)).toBe(0);
  });
});
