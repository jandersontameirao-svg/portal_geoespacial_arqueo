// Codex: run from preview root after restarting Vite. No mutation or network calls.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const req=require('module').createRequire(path.resolve('previa-geoportal/package.json'));
const state=JSON.parse(fs.readFileSync('previa-local-dados.json'));
const file=id=>state.files.find(f=>f.projectId===11&&f.id===id);
const byName=name=>state.files.find(f=>f.projectId===11&&f.officialLayerKey===name);
const expansion=byName('Expansão SE Jaguaruana II · ANEEL.geojson').vector;
const originals=byName('Expansão Jaguaruana II · versões originais ANEEL.geojson').vector;
const ada=file(14).vector,aid=file(13).vector,aii=file(12).vector;
const area=req('@turf/area').default,clip=req('polyclip-ts');
function remainder(a,b) {
  const coordinates=clip.difference(a.geometry.coordinates,b.geometry.coordinates);
  return coordinates.length?area({type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates}}):0;
}
assert.equal(originals.features.length,2);
for(const f of originals.features)assert(remainder(f,expansion.features[0])<0.01,'Versão oficial excluída da união');
assert(remainder(expansion.features[0],ada.features[0])<0.01,'Expansão fora da ADA');
assert(remainder(ada.features[0],aid.features[0])<0.1,'ADA fora da AID');
assert.equal(aii.features.length,17);
// IBGE Cidades e Estados: Jaguaruana/CE = 2307007 (seven digits).
assert(aii.features.some(f=>f.properties.codigo_ibge==='2307007'&&f.properties.nome==='Jaguaruana'));
assert.equal(file(15).vector.features.length,5,'Eixos do lote alterados indevidamente');
const report=JSON.parse(fs.readFileSync('outputs/lote12-atualizacao/conferencia-expansao-jaguaruana.json'));
assert(report.ada_atual_m2>report.ada_anterior_m2);
assert(report.aid_atual_m2>report.aid_anterior_m2);
assert.equal(state.projects.find(p=>p.id===11).jaguaruanaExpansionHash,report.assinatura);
console.log(JSON.stringify({versoes_preservadas:2,expansao_coberta_pela_ADA:true,ADA_dentro_AID:true,municipios:17,Jaguaruana_identificado:true,eixos_preservados:5,assinatura_persistida:true}));
