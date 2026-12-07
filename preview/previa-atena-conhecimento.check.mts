import assert from 'node:assert/strict';
import {atlasKnowledge} from './previa-atena-conhecimento.mts';
const record={id:'test',title:'Atlas linear',content:'ORIENTAÇÃO\nA3 paisagem 1:4.500 foco na ADA',reviewStatus:'revisado'};
assert.equal(atlasKnowledge('Crie um atlas',[{...record,reviewStatus:'a_revisar'}]).used.length,0);
const result=atlasKnowledge('Crie um atlas',[record]);assert.match(result.text,/A3 1:4500 paisagem/);assert.equal(result.used.length,1);
assert.equal(atlasKnowledge('Crie atlas A4 retrato 1:10000',[record]).text,'Crie atlas A4 retrato 1:10000');
assert.throws(()=>atlasKnowledge('Crie atlas',[record,{...record,id:'conflict',content:'ORIENTAÇÃO\nA2 paisagem 1:9000'}]),/conflitantes/);
assert.equal(atlasKnowledge('Crie buffer',[record]).used.length,0);
console.log('5 verificacoes: revisao, padroes recuperados, pedido explicito, conflito e isolamento.');

