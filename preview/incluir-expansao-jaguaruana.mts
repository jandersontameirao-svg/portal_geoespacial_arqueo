import {readFileSync,writeFileSync,renameSync,copyFileSync,readdirSync} from 'node:fs';
import {resolve,join,basename,relative} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {createConnection} from 'node:net';
import {readIbgeLayer} from './previa-ibge-dados.mts';

// Codex, 2026-12-01. Preview only. R4 section 2.1 explicitly describes
// the enlargement for the Angicos and Pecem IV line entries. This establishes
// technical scope, not final contractual allocation or environmental approval.
// Preserve both R3 polygons; their union is a conservative analysis footprint.
const req=createRequire(new URL('./previa-geoportal/package.json',import.meta.url));
const root=resolve('outputs/lote12-atualizacao'),store=resolve('previa-local-dados.json');
if(process.argv.includes('--apply')) {
  const running=await new Promise<boolean>((done,reject)=>{
    const s=createConnection({host:'127.0.0.1',port:46178});
    s.once('connect',()=>{s.destroy();done(true);});
    s.once('error',(e:any)=>e.code==='ECONNREFUSED'?done(false):reject(e));
    s.setTimeout(1500,()=>{s.destroy();reject(Error('Não foi possível verificar a prévia.'));});
  });
  if(running)throw Error('Pare a prévia na porta 46178 antes de aplicar.');
}
const hash=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
const paths=readdirSync(root,{recursive:true}).map(p=>join(root,String(p)));
const sources:any[]=[];
function source(path:string) {const s={arquivo:relative(root,path),sha256:hash(readFileSync(path))};sources.push(s);return s;}
const doc=paths.filter(p=>basename(p)==='55-JCD-0001 - Relatório R4 - 0B.doc');
if(doc.length!==1)throw Error('R4 ausente ou ambíguo.');
source(doc[0]);
const r4=readFileSync(join(root,'textos','R4-SE-Jaguaruana-II.txt'),'utf8');
if(!r4.includes('2 Módulos de Entrada de Linha (Pecém IV e Angicos)')||!r4.includes('PRESENTE AMPLIAÇÃO'))throw Error('A evidência de escopo do R4 precisa ser novamente conferida.');
source(join(root,'textos','R4-SE-Jaguaruana-II.txt'));
const proj=req('proj4'),fc=(features:any[])=>({type:'FeatureCollection',features});
const union=req('@turf/union').default,buffer=req('@turf/buffer').default,area=req('@turf/area').default;
const merge=(features:any[])=>features.length===1?features[0]:union(fc(features));
const files=paths.filter(p=>p.includes(join('geo','R3_Geo'))&&basename(p)==='Expansao_SE_JaguaruanaII.shp');
if(files.length!==2)throw Error('São esperadas duas versões da expansão nos bancos das LTs.');
const projected:any[]=[];
const versions=await Promise.all(files.sort().map(async(path,i)=>{
  const base=path.slice(0,-4),prj=readFileSync(base+'.prj','utf8');
  for(const ext of ['.shp','.shx','.dbf','.prj'])source(base+ext);
  const raw=await req('shapefile').read(path,base+'.dbf');
  if(raw.features.length!==1||raw.features[0].geometry.type!=='Polygon')throw Error('Polígono de expansão inválido.');
  projected.push(raw.features[0].geometry.coordinates);
  const geometry={type:'Polygon',coordinates:raw.features[0].geometry.coordinates.map((ring:number[][])=>ring.map(p=>proj(prj,'EPSG:4326',p.slice(0,2))))};
  return {type:'Feature',geometry,properties:{nome:'Expansão SE Jaguaruana II · versão '+(i+1),fonte:'ANEEL R3',arquivo:relative(root,path),crs_origem:prj}};
}));
// Measure difference in the source UTM coordinates; never conceal differing versions.
const clip=req('polyclip-ts');
const planarArea=(multi:number[][][][])=>multi.reduce((total,poly)=>total+poly.reduce((sum,ring,i)=>{
  let a=0;for(let j=1;j<ring.length;j++)a+=ring[j-1][0]*ring[j][1]-ring[j][0]*ring[j-1][1];
  return sum+(i?-1:1)*Math.abs(a/2);
},0),0);
const symmetric=clip.xor(projected[0],projected[1]);
const differenceArea=planarArea(symmetric);
if(differenceArea>1000)throw Error('Diferença entre versões excede limite de conferência manual de 1.000 m².');
const signature=hash(JSON.stringify(sources)),stamp=new Date().toISOString();
const footprint=fc([{...merge(versions),properties:{nome:'Expansão SE Jaguaruana II · união de versões ANEEL',fonte:'ANEEL R3/R4',metodo:'União conservadora dos dois polígonos R3; não é novo levantamento',sourceHash:signature,escopo:'Duas entradas de linha para Angicos e Pecém IV; escopo técnico do R4',ressalva:'Edital final e licença não confirmados'}}]);
const state=JSON.parse(readFileSync(store,'utf8'));
const file=(id:number)=>state.files.find((f:any)=>f.projectId===11&&f.id===id);
const axis=file(15)?.vector;
const se=state.files.find((f:any)=>f.projectId===11&&f.officialLayerKey==='SE Angicos · ANEEL.geojson')?.vector;
if(!axis||axis.features.length!==5||!se)throw Error('Complete primeiro os eixos e a SE Angicos oficiais.');
const works=fc([...axis.features,...se.features,...footprint.features]);
const ada=fc([{...merge([...buffer(axis,30,{units:'meters',steps:24}).features,...se.features,...footprint.features]),properties:{nome:'ADA',buffer_linear_m:30,subestacoes:'Polígonos SE Angicos e expansão Jaguaruana II, sem buffer adicional',fonte:'ANEEL R3/R4; parâmetros do usuário',sourceHash:signature}}]);
const aid=fc([{...merge(buffer(works,250,{units:'meters',steps:24}).features),properties:{nome:'AID',buffer_m:250,fonte:'ANEEL R3/R4; parâmetros do usuário',sourceHash:signature}}]);
const bounds=req('@turf/bbox').default(works),municipalities=readIbgeLayer('municipios',bounds.join(','));
if(!municipalities||municipalities.zoomRequired)throw Error('Malha municipal indisponível.');
const intersects=req('@turf/boolean-intersects').default;
const aii=fc(municipalities.features.filter((m:any)=>works.features.some(f=>intersects(m,f))).map((m:any)=>({...m,properties:{nome:m.properties.nome,uf:m.properties.uf,codigo_ibge:m.properties.codigo,fonte:'IBGE 2024 · malha simplificada da prévia',regra:'Interseção com os eixos, SE Angicos e expansão Jaguaruana II'}})));
const prior=state.projects.find((p:any)=>p.id===11).jaguaruanaExpansionHash;
const report={data:stamp,assinatura:signature,fontes:sources,escopo:'Confirmado tecnicamente pelo R4 e associação às duas LTs do Lote 12; atribuição contratual final não certificada',
  areas_versoes_m2:versions.map(v=>area(v)),diferenca_simetrica_utm_m2:differenceArea,expansao_uniao_m2:area(footprint),
  ada_anterior_m2:area(file(14).vector),ada_atual_m2:area(ada),aid_anterior_m2:area(file(13).vector),aid_atual_m2:area(aid),
  municipios:aii.features.map((f:any)=>f.properties),ressalvas:['R4 contém cabeçalho provisório ANEEL LEILÃO XX/XXXX – LOTE XX.','R4 estima aproximadamente 30.000 m²; os polígonos R3 são versões cartográficas distintas, sem ajuste artificial para igualar a estimativa.','Os R3 apontam interferência da expansão com Pacatanha; não é nova avaliação de impacto ou licença.']};
writeFileSync(join(root,'conferencia-expansao-jaguaruana.json'),JSON.stringify(report,null,2));
for(const [name,data]of Object.entries({expansao:footprint,versoes:fc(versions),ada,aid,aii}))writeFileSync(join(root,'jaguaruana-'+name+'.geojson'),JSON.stringify(data));
if(process.argv.includes('--apply')) {
  if(prior===signature)throw Error('Esta expansão já foi aplicada.');
  copyFileSync(store,join(root,'estado-antes-expansao-jaguaruana-'+stamp.replace(/[:.]/g,'-')+'.json'));
  function save(id:number|undefined,name:string,vector:any,visible:boolean) {
    let f=id?file(id):state.files.find((f:any)=>f.projectId===11&&f.officialLayerKey===name);
    if(!f){f={id:state.nextId++,projectId:11,createdAt:stamp,officialLayerKey:name};state.files.push(f);}
    if(!f)throw Error('Camada base ausente');
    const contents=Buffer.from(JSON.stringify(vector));
    Object.assign(f,{name,vector,contents:contents.toString('base64'),fileType:'geojson',mimeType:'application/geo+json',isGeospatial:true,isVisible:visible,fileSize:contents.length,currentVersion:(f.currentVersion??0)+1,uploadedAt:stamp,s3Url:'/previa/download/arquivo/'+f.id,sourceHash:signature});
  }
  save(12,'AII.geojson',aii,true);save(13,'AID.geojson',aid,true);save(14,'ADA.geojson',ada,true);
  save(undefined,'Expansão SE Jaguaruana II · ANEEL.geojson',footprint,true);
  save(undefined,'Expansão Jaguaruana II · versões originais ANEEL.geojson',fc(versions),false);
  Object.assign(state.projects.find((p:any)=>p.id===11),{jaguaruanaExpansionHash:signature,updatedAt:stamp});
  writeFileSync(store+'.tmp',JSON.stringify(state));renameSync(store+'.tmp',store);
}
console.log(JSON.stringify({...report,fontes:sources.length,municipios:report.municipios.length},null,2));
