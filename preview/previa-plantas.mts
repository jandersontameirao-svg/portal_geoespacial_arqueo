export type Point = [number,number];
export type Entity = {kind:"line"|"rect"|"circle"|"text"|"dimension"|"block"; a:Point; b:Point; layer:string; label:string};
export type PlantImage = { id:string; name:string; layer:string; data:string; x:number; y:number; width:number; height:number; opacity:number; role?:"background"|"logo"|"image" };
export type Plant = {
  layers?:{name:string;visible:boolean}[]; images?:PlantImage[];
  title:string; scale:number; paper:"A4"|"A3"; portrait:boolean; author:string;
  origin?:{zone:number; south:boolean; east:number; north:number; rotation:number; unit:"m"|"cm"|"mm"};
  entities:Entity[];
};
const kinds = ["line","rect","circle","text","dimension","block"];
function label(value:unknown,length:number) {
  if (typeof value !== "string" || value.length > length || /[\x00-\x1f]/.test(value)) throw Error("Confira os campos de texto.");
  return value.trim();
}
function point(value:unknown):Point {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(n=>Number.isFinite(n)&&Math.abs(n)<=100000)) throw Error("Informe coordenadas locais válidas.");
  return [value[0],value[1]];
}
export function readPlant(value:Plant):Plant {
  if (!value || !Array.isArray(value.entities) || value.entities.length > 400) throw Error("Use até 400 elementos por planta.");
  const title=label(value.title,100);
  if (!title || !Number.isInteger(value.scale) || value.scale<1 || value.scale>100000 || !["A3","A4"].includes(value.paper)) throw Error("Confira título, papel e escala.");
  const o=value.origin;
  if (o && (!Number.isInteger(o.zone)||o.zone<1||o.zone>60||typeof o.south!=="boolean"||
    !Number.isFinite(o.east)||o.east<100000||o.east>900000||!Number.isFinite(o.north)||o.north<0||o.north>10000000||
    !Number.isFinite(o.rotation)||Math.abs(o.rotation)>360||!["m","cm","mm"].includes(o.unit))) throw Error("Confira a implantação SIRGAS 2000 / UTM.");
  // Codex: sheet images use millimetres, independently of drawing scale.
  // They persist with the version and SVG, and never become GIS geometries.
  const layers=(value.layers??[]).map(item=>({name:label(item.name,40),visible:item.visible!==false}));
  if(layers.length>80)throw Error("Use até 80 camadas.");
  const images=(value.images??[]).map(item=>{
    if(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(item.data)||item.data.length>3000000)throw Error("Imagem inválida ou muito grande.");
    if(![item.x,item.y,item.width,item.height,item.opacity].every(Number.isFinite)||item.width<=0||item.height<=0||item.x<0||item.y<0||item.opacity<0||item.opacity>1)throw Error("Confira a posição e o tamanho da imagem.");
    return {...item,id:label(item.id,80),name:label(item.name,100),layer:label(item.layer,40)};
  });
  if(images.reduce((total,item)=>total+item.data.length,0)>8000000)throw Error("As imagens da planta excedem 8 MB.");
  if(images.length>12)throw Error("Use até 12 imagens por planta.");
  return {layers,images,title,scale:value.scale,paper:value.paper,portrait:value.portrait===true,author:label(value.author,80),
    origin:o && {zone:o.zone,south:o.south,east:o.east,north:o.north,rotation:o.rotation,unit:o.unit},
    entities:value.entities.map(item=>{
      if (!item || !kinds.includes(item.kind)) throw Error("Tipo de elemento indisponível.");
      const a=point(item.a), b=point(item.b);
      if (["rect","block"].includes(item.kind) && (a[0]===b[0]||a[1]===b[1])) throw Error("O retângulo precisa de largura e altura.");
      if (item.kind!=="text"&&a[0]===b[0]&&a[1]===b[1]) throw Error("Os dois pontos precisam ser diferentes.");
      return {kind:item.kind,a,b,layer:label(item.layer,40)||"Geral",label:label(item.label,100)};
    })};
}
export const metresPerUnit = (unit?:string) => unit==="mm" ? .001 : unit==="cm" ? .01 : 1;
export function samplePlant(title:string):Plant {
  return {title,scale:100,paper:"A3",portrait:false,author:"Ensaio fictício",
    entities:[
      {kind:"rect",a:[0,0],b:[12,8],layer:"Implantação",label:"Lote fictício"},
      {kind:"rect",a:[2,2],b:[9,6],layer:"Edificação",label:"Edificação fictícia"},
      {kind:"text",a:[3,4],b:[3,4],layer:"Anotações",label:"Planta de ensaio"},
      {kind:"dimension",a:[0,-1],b:[12,-1],layer:"Cotas",label:""},
    ]};
}
export function plantGeoJson(plant:Plant,project:(point:Point)=>Point) {
  return {type:"FeatureCollection",features:plant.entities.flatMap((entity,index)=>{
    const {kind,a,b}=entity;
    if (kind==="dimension"||kind==="text") return [];
    let geometry:unknown;
    if (kind==="line") geometry={type:"LineString",coordinates:[a,b].map(project)};
    else {
      const radius=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const ring:Point[]=kind==="circle" ? Array.from({length:48},(_,i)=>{
        const theta=i*Math.PI/24;
        return [a[0]+radius*Math.cos(theta),a[1]+radius*Math.sin(theta)];
      }) : [a,[b[0],a[1]],b,[a[0],b[1]]];
      geometry={type:"Polygon",coordinates:[[...ring,ring[0]].map(project)]};
    }
    return [{type:"Feature",id:index+1,geometry,properties:{nome:entity.label||entity.layer,camada:entity.layer,tipo:kind}}];
  })};
}

