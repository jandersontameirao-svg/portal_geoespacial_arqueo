const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const req=require('module').createRequire(path.resolve('previa-geoportal/package.json'));
const state=JSON.parse(fs.readFileSync('previa-local-dados.json'));
const layer=id=>state.files.find(f=>f.projectId===11&&f.id===id).vector;
const axis=layer(15),ada=layer(14),aid=layer(13),aii=layer(12);
const se=state.files.find(f=>f.projectId===11&&f.officialLayerKey==='SE Angicos · ANEEL.geojson').vector;
const area=req('@turf/area').default,contains=req('@turf/boolean-point-in-polygon').default;
const difference=fc=>{const c=req('polyclip-ts').difference(...fc.features.map(f=>f.geometry.coordinates));return c.length?{type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:c}}:null;};
const fc=features=>({type:'FeatureCollection',features});
assert.equal(axis.features.length,5);
assert.equal(aii.features.length,17);
let points=0;
for(const f of axis.features)for(const coordinates of f.geometry.coordinates){
  const p={type:'Feature',properties:{},geometry:{type:'Point',coordinates}};
  assert(contains(p,ada.features[0]),'Eixo fora da ADA');
  assert(contains(p,aid.features[0]),'Eixo fora da AID');
  points++;
}
const uncovered=difference(fc([se.features[0],ada.features[0]]));
assert(!uncovered||area(uncovered)<0.01,'ADA não cobre a SE');
const outside=difference(fc([ada.features[0],aid.features[0]]));
assert(!outside||area(outside)<0.1,'ADA fora da AID');
assert(aii.features.every(f=>f.properties.nome&&f.properties.codigo_ibge),'Município sem nome/código');
const report=JSON.parse(fs.readFileSync('outputs/lote12-atualizacao/conferencia-complementacao.json'));
assert.equal(report.conferencia_vertices.length,65);
assert(report.conferencia_vertices.every(v=>v.desvio_tabela_arredondada_m<1.5));
const historical=state.files.filter(f=>f.projectId===11&&f.name.startsWith('Histórico'));
assert(historical.every(f=>!f.isVisible));
console.log(JSON.stringify({diretrizes:5,vertices_internos_ADA_AID:points,SE_coberta:true,ADA_dentro_AID:true,municipios:17,vertices_R3_conferidos:65,historicos_desligados:historical.length}));
