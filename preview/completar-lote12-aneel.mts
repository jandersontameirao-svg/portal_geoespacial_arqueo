import {readFileSync,writeFileSync,renameSync,copyFileSync,readdirSync,mkdirSync} from 'node:fs';
import {resolve,join,basename,relative} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {createConnection} from 'node:net';
import {readIbgeLayer} from './previa-ibge-dados.mts';

// Codex: offline preview migration. Dry run is default; --apply requires stopped Vite.
// Preserve official geometry, distinguish circuit count from mapped centerlines,
// and keep official easements separate from user-defined influence distances.
const req=createRequire(new URL('./previa-geoportal/package.json',import.meta.url));
if(process.argv.includes('--apply')) {
  const running=await new Promise<boolean>((resolve,reject)=>{
    const socket=createConnection({host:'127.0.0.1',port:46178});
    socket.once('connect',()=>{socket.destroy();resolve(true);});
    socket.once('error',(error:any)=>error.code==='ECONNREFUSED'?resolve(false):reject(error));
    socket.setTimeout(1500,()=>{socket.destroy();reject(Error('Não foi possível verificar o servidor da prévia.'));});
  });
  if(running)throw Error('Pare o servidor local na porta 46178 antes de aplicar, para evitar sobrescrita pelo estado em memória.');
}
const root=resolve('outputs/lote12-atualizacao'), store=resolve('previa-local-dados.json');
const paths=readdirSync(root,{recursive:true}).map(p=>join(root,String(p)));
const sources:any[]=[];
const proj=req('proj4');
const utm='+proj=utm +zone=24 +south +ellps=GRS80 +units=m +no_defs';
const toMeters=(p:number[])=>proj('EPSG:4326',utm,p.slice(0,2));
const hash=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
function source(path:string) {
  const item={arquivo:relative(root,path),sha256:hash(readFileSync(path))};
  if(!sources.some(s=>s.arquivo===item.arquivo)) sources.push(item);
  return item;
}
function find(test:(p:string)=>boolean) {
  const matches=paths.filter(test);
  if(matches.length!==1) throw Error('Fonte ausente ou ambígua: '+matches.join(', '));
  return matches[0];
}
function mapCoords(c:any,transform:(p:number[])=>number[]):any {
  return typeof c[0]==='number'?transform(c):c.map((p:any)=>mapCoords(p,transform));
}
async function shape(path:string,name:string) {
  const base=path.slice(0,-4),prj=readFileSync(base+'.prj','utf8');
  for(const ext of ['.shp','.shx','.dbf','.prj']) source(base+ext);
  const fc=await req('shapefile').read(base+'.shp',base+'.dbf');
  return fc.features.map((f:any)=>({...f,properties:{nome:name,fonte:'ANEEL R3',arquivo:relative(root,path),crs_origem:prj,...source(path)},
    geometry:{...f.geometry,coordinates:mapCoords(f.geometry.coordinates,p=>proj(prj,'EPSG:4326',p.slice(0,2)))}}));
}
function kmz(path:string,name:string) {
  const zip=new(req('adm-zip'))(path),entry=zip.getEntries().find((e:any)=>/\.kml$/i.test(e.entryName));
  if(!entry) throw Error('KML ausente');
  const fc=req('@mapbox/togeojson').kml(new(req('@xmldom/xmldom').DOMParser)().parseFromString(entry.getData().toString('utf8'),'text/xml'));
  return fc.features.map((f:any)=>({...f,properties:{nome:name+' · '+(f.properties.name??f.geometry.type),fonte:'ANEEL R3',...source(path)},
    geometry:{...f.geometry,coordinates:mapCoords(f.geometry.coordinates,p=>p.slice(0,2))}}));
}
const main=await Promise.all(['LT ANG - JAG II_C1','LT JAG II - PEC IV_C1'].map((part,i)=>shape(find(p=>p.includes(join('geo','R3_Geo',part))&&basename(p).toLowerCase()==='diretriz_final.shp'),['LT Angicos–Jaguaruana II','LT Jaguaruana II–Pecém IV'][i])));
if(main.some(f=>f.length!==1||f[0].geometry.type!=='LineString')) throw Error('Confira os dois eixos oficiais.');
const se=await shape(find(p=>p.includes(join('geo','R3_Geo'))&&basename(p)==='SE_500kV_Angicos.shp'),'SE Angicos · área oficial');
if(se.length!==1||se[0].geometry.type!=='Polygon') throw Error('Polígono da SE inválido.');
const sections=['Secc LT 500kV Açu III - Monte Verde C1, na SE Angicos.kmz','Secc LT 500kV JC III - ACU III C2, na SE Angicos.kmz'].map((filename,i)=>kmz(find(p=>basename(p)===filename),['Seccionamento Açu III–Monte Verde C1 na SE Angicos','Seccionamento João Câmara III–Açu III C2 na SE Angicos'][i]));
const sectionLines=sections.flat().filter(f=>f.geometry.type==='LineString');
if(sectionLines.length!==3) throw Error('Esperadas três diretrizes de seccionamento (uma comum e dois ramais).');
const fc=(features:any[])=>({type:'FeatureCollection',features});
const axis=fc([...main.flat(),...sectionLines]);
for(const f of [...axis.features,...se]) for(const p of f.geometry.type==='Polygon'?f.geometry.coordinates.flat():f.geometry.coordinates) {
  if(!p.every(Number.isFinite)||p[0]<-42||p[0]>-35||p[1]<-7||p[1]>-2) throw Error('Coordenada fora da região esperada.');
}
const state=JSON.parse(readFileSync(store,'utf8'));
const old=JSON.parse(readFileSync(join(root,'kmz-importado.geojson'),'utf8'));
old.features=old.features.filter((f:any)=>f.geometry.type==='LineString');
function length(f:any) {
  const p=f.geometry.coordinates.map(toMeters);
  return p.slice(1).reduce((sum:number,c:number[],i:number)=>sum+Math.hypot(c[0]-p[i][0],c[1]-p[i][1]),0);
}
// Vincenty inverse on GRS80: compare ellipsoidal distance with the R3,
// without mistaking UTM grid distance (scale factor varies) for ground distance.
function geodesic(p:number[],q:number[]) {
  const a=6378137,flattening=1/298.257222101,b=a*(1-flattening),rad=Math.PI/180;
  const u1=Math.atan((1-flattening)*Math.tan(p[1]*rad)),u2=Math.atan((1-flattening)*Math.tan(q[1]*rad));
  const s1=Math.sin(u1),c1=Math.cos(u1),s2=Math.sin(u2),c2=Math.cos(u2),L=(q[0]-p[0])*rad;
  let lambda=L,sinSigma=0,cosSigma=0,sigma=0,sinAlpha=0,cos2Alpha=0,cos2Mid=0,converged=false;
  for(let step=0;step<100;step++) {
    sinSigma=Math.hypot(c2*Math.sin(lambda),c1*s2-s1*c2*Math.cos(lambda));
    if(!sinSigma)return 0;
    cosSigma=s1*s2+c1*c2*Math.cos(lambda);sigma=Math.atan2(sinSigma,cosSigma);
    sinAlpha=c1*c2*Math.sin(lambda)/sinSigma;cos2Alpha=1-sinAlpha*sinAlpha;
    cos2Mid=cos2Alpha?cosSigma-2*s1*s2/cos2Alpha:0;
    const C=flattening/16*cos2Alpha*(4+flattening*(4-3*cos2Alpha));
    const next=L+(1-C)*flattening*sinAlpha*(sigma+C*sinSigma*(cos2Mid+C*cosSigma*(-1+2*cos2Mid*cos2Mid)));
    if(Math.abs(next-lambda)<1e-12){converged=true;break;}lambda=next;
  }
  if(!converged)throw Error('Distância elipsoidal não convergiu.');
  const uSq=cos2Alpha*(a*a-b*b)/(b*b);
  const A=1+uSq/16384*(4096+uSq*(-768+uSq*(320-175*uSq)));
  const B=uSq/1024*(256+uSq*(-128+uSq*(74-47*uSq)));
  const delta=B*sinSigma*(cos2Mid+B/4*(cosSigma*(-1+2*cos2Mid*cos2Mid)-B/6*cos2Mid*(-3+4*sinSigma*sinSigma)*(-3+4*cos2Mid*cos2Mid)));
  return b*A*(sigma-delta);
}
if(Math.abs(geodesic([0,0],[1,0])-111319.490793)>0.01||Math.abs(geodesic([0,0],[0,1])-110574.388554)>0.01)throw Error('Referências de distância não conferem.');
const ellipsoidLength=(f:any)=>f.geometry.coordinates.slice(1).reduce((sum:number,p:number[],i:number)=>sum+geodesic(f.geometry.coordinates[i],p),0);
function distanceToSegment(p:number[],a:number[],b:number[]) {
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
}
function directed(a:any,b:any) {
  const points=b.geometry.coordinates.map(toMeters);
  return Math.max(...a.geometry.coordinates.map(toMeters).map((p:number[])=>Math.min(...points.slice(1).map((q:number[],i:number)=>distanceToSegment(p,points[i],q)))));
}
const comparison=main.map((features,i)=>({nome:features[0].properties.nome,vertices:features[0].geometry.coordinates.length,
  extensao_utm_m:length(features[0]),extensao_elipsoidal_grs80_m:ellipsoidLength(features[0]),extensao_documento_km:[161.43,205.96][i],
  desvio_max_vertices_m:Math.max(directed(features[0],old.features[i]),directed(old.features[i],features[0])),
  metodo:'Desvio bidirecional de vértices aos segmentos em SIRGAS 2000/UTM 24S; não é levantamento de campo.'}));
const vertexComparison=main.flatMap((features,i)=>{
  const official=features[0].geometry.coordinates;
  const text=readFileSync(join(root,'textos',i?'R3_LT_JaguaruanaII-PecemIV_Final.txt':'R3_LT_Angicos-JaguaruanaII_Final.txt'),'utf8');
  const rows=[...text.matchAll(/(?:^V(\d+)|\bPórtico\s*\(V(\d+)\)|^\(V(\d+)\))\s+(-\d+[.,]\d+)\s+(-\d+[.,]\d+)/gm)];
  return rows.map(row=>{
    const vertex=Number(row[1]??row[2]??row[3]), index=i?official.length-vertex:vertex-1;
    const a=toMeters(official[index]),b=toMeters([Number(row[5].replace(',','.')),Number(row[4].replace(',','.'))]);
    const delta=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(delta>1.5)throw Error('Shapefile diverge da tabela R3: '+features[0].properties.nome+' V'+vertex+' '+delta+' m');
    const previous=toMeters(old.features[i].geometry.coordinates[index]);
    return {trecho:features[0].properties.nome,vertice:vertex,desvio_tabela_arredondada_m:delta,deslocamento_vs_kmz_m:Math.hypot(a[0]-previous[0],a[1]-previous[1])};
  });
});
if(vertexComparison.length!==65)throw Error('Tabelas de vértices R3 incompletas: '+vertexComparison.length);
const buffer=req('@turf/buffer').default,union=req('@turf/union').default;
function merge(features:any[]) {if(!features.length)throw Error('Geometria vazia');return features.length===1?features[0]:union(fc(features));}
// ADA includes the actual SE footprint; only linear installations get 30 m per side.
const ada=fc([{...merge([...buffer(axis,30,{units:'meters',steps:24}).features,...se]),properties:{nome:'ADA',buffer_linear_m:30,subestacao:'polígono oficial sem buffer adicional',fonte:'ANEEL R3; parâmetros do usuário'}}]);
const aid=fc([{...merge(buffer(fc([...axis.features,...se]),250,{units:'meters',steps:24}).features),properties:{nome:'AID',buffer_m:250,fonte:'ANEEL R3; parâmetros do usuário'}}]);
const bbox=req('@turf/bbox').default(fc([...axis.features,...se]));
const municipalities=readIbgeLayer('municipios',bbox.join(','));
if(!municipalities||municipalities.zoomRequired)throw Error('Malha IBGE indisponível');
const intersects=req('@turf/boolean-intersects').default;
const aii=fc(municipalities.features.filter((m:any)=>[...axis.features,...se].some(f=>intersects(m,f))).map((m:any)=>({...m,properties:{nome:m.properties.nome,uf:m.properties.uf,codigo_ibge:m.properties.codigo,fonte:'IBGE 2024 · malha simplificada da prévia',regra:'Interseção com eixos e área oficial da SE Angicos'}})));
const signature=hash(JSON.stringify(sources)),stamp=new Date().toISOString();
const area=req('@turf/area').default;
const report={data:stamp,assinatura:signature,fontes:sources,comparacao:comparison,conferencia_vertices:vertexComparison,se_area_m2:area(fc(se)),seccionamentos:sectionLines.map(f=>({nome:f.properties.nome,vertices:f.geometry.coordinates.length,extensao_utm_m:length(f)})),
  municipios:aii.features.map((f:any)=>f.properties),ada_area_m2:area(ada),aid_area_m2:area(aid),
  ressalvas:['Açu III–Monte Verde possui uma diretriz comum, sem inventar um segundo eixo para representar dois circuitos.','1,83 e 2,17 km: preservar os ramais oficiais, não forçar igualdade.','Faixas de servidão oficiais são camadas próprias; ADA 30 m e AID 250 m são parâmetros do usuário.','Expansão da SE Jaguaruana II não incluída como área de obra sem confirmação do escopo.','Malha IBGE simplificada: validar divisas antes de conclusão de licenciamento.']};
mkdirSync(root,{recursive:true});
writeFileSync(join(root,'conferencia-complementacao.json'),JSON.stringify(report,null,2));
for(const [name,data] of Object.entries({eixos:axis,se:fc(se),ada,aid,aii}))writeFileSync(join(root,'oficial-'+name+'.geojson'),JSON.stringify(data));
if(process.argv.includes('--apply')) {
  const project=state.projects.find((p:any)=>p.id===11);
  if(project.officialAlignmentHash===signature)throw Error('Fontes já aplicadas.');
  copyFileSync(store,join(root,'estado-antes-complementacao-'+stamp.replace(/[:.]/g,'-')+'.json'));
  function save(id:number|undefined,name:string,vector:any,visible:boolean) {
    let file=id?state.files.find((f:any)=>f.id===id&&f.projectId===11):state.files.find((f:any)=>f.projectId===11&&f.officialLayerKey===name);
    if(!file){file={id:state.nextId++,projectId:11,createdAt:stamp,officialLayerKey:name};state.files.push(file);}
    if(!file)throw Error('Camada base ausente');
    const contents=Buffer.from(JSON.stringify(vector));
    Object.assign(file,{name,fileType:'geojson',mimeType:'application/geo+json',isGeospatial:true,isVisible:visible,vector,contents:contents.toString('base64'),fileSize:contents.length,currentVersion:(file.currentVersion??0)+1,uploadedAt:stamp,s3Url:'/previa/download/arquivo/'+file.id,sourceHash:signature});
  }
  save(12,'AII.geojson',aii,true);save(13,'AID.geojson',aid,true);save(14,'ADA.geojson',ada,true);save(15,'Eixo.geojson',axis,true);
  save(undefined,'SE Angicos · ANEEL.geojson',fc(se),true);
  save(undefined,'Seccionamentos · ANEEL.geojson',fc(sectionLines),false);
  save(undefined,'Faixas de servidão dos seccionamentos · ANEEL.geojson',fc(sections.flat().filter(f=>f.geometry.type==='Polygon')),false);
  Object.assign(project,{officialAlignmentHash:signature,updatedAt:stamp});
  // Existing derived intersections are stale after geometry changes; retain them as history.
  for(const file of state.files.filter((f:any)=>f.projectId===11&&f.vector&&![12,13,14,15].includes(f.id)&&!f.officialLayerKey))file.isVisible=false;
  writeFileSync(store+'.tmp',JSON.stringify(state));renameSync(store+'.tmp',store);
}
console.log(JSON.stringify({...report,fontes:sources.length,conferencia_vertices:{verificados:vertexComparison.length,maior_desvio_tabela_m:Math.max(...vertexComparison.map(v=>v.desvio_tabela_arredondada_m)),alteracoes:vertexComparison.filter(v=>v.deslocamento_vs_kmz_m>2)},municipios:report.municipios.map((m:any)=>m.nome)},null,2));
