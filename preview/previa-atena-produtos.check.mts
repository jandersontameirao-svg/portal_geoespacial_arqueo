import assert from 'node:assert/strict';
import {atlasKnowledge} from './previa-atena-conhecimento.mts';
import {readPlant,samplePlant} from './previa-plantas.mts';
const paper={id:'folha',title:'Folha e orientação padrão',content:'ORIENTAÇÃO\nCriar mapas em A3 paisagem. COMO PROCEDER conferir.',reviewStatus:'revisado'};
const atlas={id:'atlas',title:'Atlas linear',content:'ORIENTAÇÃO\nA3 paisagem 1:4.500 ADA',reviewStatus:'revisado'};
for(const request of ['Crie um mapa de localização','Crie uma planta de ensaio']){
 const result=atlasKnowledge(request,[paper,atlas]);assert.match(result.text,/A3 paisagem/);assert.doesNotMatch(result.text,/4500/);assert.deepEqual(result.used.map(x=>x.id),['folha']);
}
assert.equal(atlasKnowledge('Crie planta A4 retrato',[paper]).text,'Crie planta A4 retrato');
assert.equal(atlasKnowledge('Crie mapa',[{...paper,reviewStatus:'a_revisar'}]).used.length,0);
const plant=readPlant({...samplePlant('Teste'),images:[{id:'fundo',name:'Referencia',layer:'Fundo',role:'background',data:'data:image/png;base64,aGVsbG8=',x:9,y:9,width:400,height:240,opacity:0.65}]});
assert.equal(plant.images?.[0].role,'background');assert.equal(plant.origin,undefined);
console.log('Mapas e plantas: padroes revisados, isolamento da escala de atlas, pedido explicito e fundo nao georreferenciado conferidos.');

