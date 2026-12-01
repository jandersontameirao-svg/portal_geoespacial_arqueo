import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const load = (name:string) => JSON.parse(readFileSync(resolve('client/public/preview-cultural/'+name+'.geojson'),'utf8'));
it('keeps only state-protected Fortaleza records and their municipal coverage',()=>{
  const data=load('ce-fortaleza-estaduais');
  expect(data.features).toHaveLength(20);
  for(const f of data.features) {
    expect(f.properties.TTOMB).toBe('Estadual');
    expect(f.properties.cobertura).toContain('Somente município de Fortaleza');
    expect(f.properties.ANO_REF).toBe(2016);
  }
});
it('retains Natal point and polygon collections separately with classification caveats',()=>{
  const points=load('rn-natal-pontos'), polygons=load('rn-natal-poligonos');
  expect(points.features).toHaveLength(18);
  expect(polygons.features).toHaveLength(3);
  for(const f of points.features) expect(f.geometry.type).toBe('Point');
  for(const f of polygons.features) expect(f.properties.ressalva).toContain('Classificação a conferir');
});
it('preserves geographic coordinates in the actual municipal region',()=>{
  for(const name of ['ce-fortaleza-estaduais','rn-natal-pontos','rn-natal-poligonos']) {
    const coords=(a:any):number[][]=>typeof a[0]==='number'?[a]:a.flatMap(coords);
    for(const f of load(name).features) for(const [lon,lat] of coords(f.geometry.coordinates)) {
      expect(lon).toBeGreaterThan(-39);expect(lon).toBeLessThan(-34);
      expect(lat).toBeGreaterThan(-7);expect(lat).toBeLessThan(-3);
    }
  }
});
