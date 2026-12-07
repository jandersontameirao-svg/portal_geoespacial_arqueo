import assert from 'node:assert/strict';
import {georeferencedPlant} from './previa-planta-georreferenciada.mts';
import {readPlant,plantGeoPosition} from './previa-plantas.mts';
const shell=[[-39,-6],[-38.999,-6],[-38.999,-5.999],[-39,-6]];
const hole=[[-38.9998,-5.9998],[-38.9997,-5.9998],[-38.9998,-5.9997],[-38.9998,-5.9998]];
let requested:any;
const doc=readPlant(await georeferencedPlant([{id:1,name:'ADA.geojson',layerData:{features:[{type:'Feature',id:7,properties:{nome:'Controle'},geometry:{type:'Polygon',coordinates:[shell,hole]}}]}}],'A3',false,'',5000,async(center,width,height)=>{requested={center,width,height};return 'data:image/png;base64,aGVsbG8=';}));
assert.equal(doc.entities.length,0);assert.equal(doc.geo?.layers[0].features[0].geometry.coordinates.length,2);assert.equal(doc.geo?.layers[0].features[0].id,7);
const g=doc.geo!;assert.equal(requested.width,402*5);assert.equal(requested.height,245*5);
const topLeft=plantGeoPosition([g.bounds.west,g.bounds.north],g.center,doc.scale,420,297);assert.ok(Math.abs(topLeft[0]-9)<1e-9&&Math.abs(topLeft[1]-9)<1e-9);
const a=plantGeoPosition(g.center,g.center,5000,420,297),b=plantGeoPosition([g.center[0]+100,g.center[1]],g.center,5000,420,297);assert.equal(b[0]-a[0],20);
assert.throws(()=>readPlant({...doc,origin:{...doc.origin!,zone:23}}),/inconsistente/);
console.log('Geometrias reais, aneis internos, identidade, recorte raster, escala metrica e CRS inconsistente conferidos.');

