import type {Plant} from "./previa-plantas.mts";
import {projectPlantCoordinate,plantBasemap} from './previa-raster/angicos/prancha.mts';

/** Codex: snapshot actual project geometries, preserving holes, feature IDs and
 * attributes; never simplify geometry silently or invent CAD entities.
 * Raster is sampled in the very same SIRGAS 2000 / UTM 24S coordinate frame.
 * Limits are deliberately local to the Angicos preview, not a global CRS rule.
 */
export async function georeferencedPlant(layers:any[],paper:'A3'|'A4',portrait:boolean,author:string,requestedScale?:number,fetchBase=plantBasemap):Promise<Plant> {
  const points:number[][]=[];
  function coordinates(value:any):any {
    if(!Array.isArray(value))throw Error('Coordenadas indisponíveis.');
    if(typeof value[0]==='number'){
      if(value.length<2||!value.slice(0,2).every(Number.isFinite))throw Error('Coordenadas inválidas.');
      const p=projectPlantCoordinate(value.slice(0,2));points.push(p);return p;
    }
    return value.map(coordinates);
  }
  const selected=layers.map(layer=>({id:layer.id,name:layer.name,color:layer.defaultStyle?.color||'#eb6d24',features:layer.layerData.features.map((feature:any)=>{
    if(!feature.geometry||!['Point','MultiPoint','LineString','MultiLineString','Polygon','MultiPolygon'].includes(feature.geometry.type))throw Error('Geometria não suportada na planta: '+feature.geometry?.type);
    return {...feature,geometry:{type:feature.geometry.type,coordinates:coordinates(feature.geometry.coordinates)}};
  })}));
  if(!points.length)throw Error('Não há geometrias reais para criar a planta.');
  let west=Infinity,east=-Infinity,south=Infinity,north=-Infinity;
  for(const [x,y]of points){west=Math.min(west,x);east=Math.max(east,x);south=Math.min(south,y);north=Math.max(north,y);}
  const w=portrait?(paper==='A3'?297:210):(paper==='A3'?420:297);
  const h=portrait?(paper==='A3'?420:297):(paper==='A3'?297:210);
  const frame={x:9,y:9,w:w-18,h:h-52};
  const scale=requestedScale??Math.ceil(Math.max((east-west)*1000/frame.w,(north-south)*1000/frame.h)*1.08/5000)*5000;
  if(!Number.isInteger(scale)||scale<1||scale>10000000)throw Error('Escala fora do intervalo permitido.');
  const center=[(west+east)/2,(south+north)/2] as [number,number];
  const width=frame.w*scale/1000,height=frame.h*scale/1000;
  const bounds={west:center[0]-width/2,east:center[0]+width/2,south:center[1]-height/2,north:center[1]+height/2};
  const data=await fetchBase(center,width,height);
  return {title:'Planta georreferenciada · LT Angicos · Atena',paper,portrait,author,scale,
    origin:{zone:24,south:true,east:center[0],north:center[1],rotation:0,unit:'m' as const},entities:[],
    geo:{crs:'EPSG:31984' as const,center,bounds,layers:selected,source:'Camadas reais do projeto; satélite Esri / comunidade GIS',createdAt:new Date().toISOString()},
    layers:selected.map(layer=>({name:layer.name,visible:true})),
    images:[{id:crypto.randomUUID(),name:'Satélite georreferenciado · SIRGAS 2000 / UTM 24S',layer:'Imagem de fundo',role:'background' as const,data,x:frame.x,y:frame.y,width:frame.w,height:frame.h,opacity:1}]};
}

