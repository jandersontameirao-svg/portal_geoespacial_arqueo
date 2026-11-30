import { readFileSync, writeFileSync, renameSync, mkdirSync, copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readIbgeLayer } from './previa-ibge-dados.mts';

// Run with the preview server stopped. Input is the user's KMZ, never a production database.
const require = createRequire(new URL('./previa-geoportal/package.json', import.meta.url));
const directory = new URL('./outputs/lote12-atualizacao/', import.meta.url);
mkdirSync(directory, { recursive: true });
const store = new URL('./previa-local-dados.json', import.meta.url);
const state = JSON.parse(readFileSync(store, 'utf8'));
const original = readFileSync(process.argv[2]);
const hash = createHash('sha256').update(original).digest('hex');
if (state.projects.find((p:any) => p.id === 11)?.alignmentHash === hash) throw Error('Este KMZ já foi aplicado.');
const entries = new (require('adm-zip'))(original).getEntries();
const entry = entries.find((item:any) => !item.isDirectory && /\.kml$/i.test(item.entryName));
if (!entry || entry.header.size > 8_000_000) throw Error('KML indisponível ou acima do limite.');
const vector = require('@mapbox/togeojson').kml(new (require('@xmldom/xmldom').DOMParser)().parseFromString(entry.getData().toString('utf8'), 'text/xml'));
const lines = vector.features.filter((f:any) => f.geometry.type === 'LineString');
if (lines.length !== 2) throw Error('Confira as duas diretrizes do Lote 12.');
const names = ['LT Angicos–Jaguaruana II', 'LT Jaguaruana II–Pecém IV'];
const axis = { type:'FeatureCollection', features:lines.map((f:any,i:number) => ({
  type:'Feature',properties:{nome:names[i],fonte:'Lote 12.kmz',sha256:hash,extensao_informada_km:f.properties.ext_km},
  geometry:{...f.geometry,coordinates:f.geometry.coordinates.map((p:number[]) => p.slice(0,2))},
})) };
const points = axis.features.flatMap((f:any) => f.geometry.coordinates);
if (!points.every((p:number[])=>p.length===2 && p.every(Number.isFinite) && Math.abs(p[0])<=180 && Math.abs(p[1])<=90)) throw Error('Coordenadas inválidas.');
const buffer = require('@turf/buffer').default;
const union = require('@turf/union').default;
function influence(kind:string, metres:number) {
  const result = buffer(axis,metres,{units:'meters',steps:16});
  const merged = union(result);
  if (!merged) throw Error('Buffer vazio.');
  return {type:'FeatureCollection',features:[{...merged,properties:{camada:kind,buffer_m:metres,fonte:'Lote 12.kmz',sha256:hash}}]};
}
const ada = influence('ADA',30), aid = influence('AID',250);
const bounds = [Math.min(...points.map((p:number[])=>p[0])),Math.min(...points.map((p:number[])=>p[1])),Math.max(...points.map((p:number[])=>p[0])),Math.max(...points.map((p:number[])=>p[1]))];
const municipalities = readIbgeLayer('municipios',bounds.join(','));
if (!municipalities || municipalities.zoomRequired) throw Error('Malha municipal indisponível.');
const intersects = require('@turf/boolean-intersects').default;
// User's AII rule is municipalities intersecting the axis, not the buffer.
const aii = {type:'FeatureCollection',features:municipalities.features.filter((m:any)=>axis.features.some((f:any)=>intersects(m,f))).map((m:any)=>({
  ...m,properties:{nome:m.properties.nome,uf:m.properties.uf,codigo_ibge:m.properties.codigo,fonte:'IBGE 2024 · malha simplificada da prévia',intercepta_eixo:true,sha256:hash},
}))};
if (!aii.features.length) throw Error('Nenhum município interceptado.');
const timestamp = new Date().toISOString();
copyFileSync(store,new URL('estado-anterior-'+timestamp.replace(/[:.]/g,'-')+'.json',directory));
copyFileSync(process.argv[2],new URL('Lote 12.kmz',directory));
for (const [id,data] of [[12,aii],[13,aid],[14,ada],[15,axis]] as const) {
  const file = state.files.find((f:any)=>f.id===id && f.projectId===11);
  if (!file) throw Error('Camada base ausente: '+id);
  const contents = Buffer.from(JSON.stringify(data));
  Object.assign(file,{vector:data,contents:contents.toString('base64'),fileSize:contents.length,currentVersion:(file.currentVersion??1)+1,uploadedAt:timestamp,isVisible:true,sourceHash:hash});
}
// Old analyses remain explicitly historical until recomputed against the larger AII.
for (const file of state.files.filter((f:any)=>f.projectId===11 && ![12,13,14,15].includes(f.id) && f.vector)) {
  file.name='Histórico do trecho Angicos–Jaguaruana II · '+file.name;
  file.isVisible=false;
  file.analysisKind=file.analysisKind?'historico-'+file.analysisKind:undefined;
}
const project = state.projects.find((p:any)=>p.id===11);
Object.assign(project,{name:'Lote 12 · Angicos–Jaguaruana II–Pecém IV',code:'LOTE-12-ANEEL-2027',alignmentHash:hash,updatedAt:timestamp});
const revision = {sha256:hash,atualizado:timestamp,trechos:axis.features.map((f:any)=>f.properties),municipios:aii.features.map((f:any)=>f.properties),observacao:'KMZ contém duas diretrizes e faixas. SE e seccionamentos não identificados. Buffers adotados: ADA 30 m e AID 250 m por lado. Cruzamentos IPHAN anteriores são históricos.'};
writeFileSync(new URL('conferencia.json',directory),JSON.stringify(revision,null,2));
writeFileSync(fileURLToPath(store)+'.tmp',JSON.stringify(state));
renameSync(fileURLToPath(store)+'.tmp',store);
console.log(JSON.stringify({trechos:2,municipios:aii.features.length,sha256:hash}));
