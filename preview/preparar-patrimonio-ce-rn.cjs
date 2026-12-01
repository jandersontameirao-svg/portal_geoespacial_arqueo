// Codex: offline conversion of public municipal downloads, never project/acervo data.
// Run at the workspace root after downloading the files documented in provenance.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const req = createRequire(path.resolve('previa-geoportal/package.json'));
const target = path.resolve('previa-geoportal/client/public/preview-cultural');
fs.mkdirSync(target, { recursive: true });
const consulted = '2026-12-01';
function save(name, data, metadata) {
  for (const feature of data.features) {
    if (!feature.geometry) throw Error('Geometria ausente');
    feature.properties = { ...feature.properties, ...metadata, consultado_em: consulted };
  }
  fs.writeFileSync(path.join(target, name + '.geojson'), JSON.stringify(data));
  console.log(name, data.features.length);
}
const ce = JSON.parse(fs.readFileSync('outputs/fortaleza-tombados-original.json', 'utf8'));
if (ce.type !== 'FeatureCollection') throw Error('GeoJSON inválido');
save('ce-fortaleza-estaduais', {type:'FeatureCollection',features:ce.features.filter(f=>f.properties.TTOMB==='Estadual')}, {
  cobertura:'Somente município de Fortaleza/CE', fonte:'SECULTFOR · Fortaleza Dados Abertos',
  pagina_fonte:'https://dados.fortaleza.ce.gov.br/dataset/bens_tombados',
  referencia:'ANO_REF do arquivo: 2016; catálogo atualizado em 17/11/2022',
});
for (const kind of ['pontos','poligonos']) {
  const kml = fs.readFileSync('outputs/natal-estaduais-'+kind+'.kml','utf8');
  const xml = new(req('@xmldom/xmldom').DOMParser)().parseFromString(kml,'text/xml');
  const fc = req('@mapbox/togeojson').kml(xml);
  save('rn-natal-'+kind, fc, {
    cobertura:'Somente município de Natal/RN', fonte:'SEMURB Natal · Plano Diretor 2022 · Mapa 9',
    pagina_fonte:'https://natal.rn.gov.br/semurb/plano-diretor-2022', referencia:'Plano Diretor 2022',
    ...(kind==='poligonos' ? {ressalva:'Classificação a conferir: Tombamento=Estadual, mas Zoneamento menciona IPHAN e entornos. Não interpretar como poligonais estaduais validadas.'} : {}),
  });
}
