import {samplePlant} from './previa-plantas.mts';
import {readStudioView,readPaper} from './previa-layout.mts';
import {prepareStudioBases} from './previa-raster/angicos/prancha.mts';

/** Codex: preview adapter for reviewed map/plant creation. Reuses the existing
 * save APIs and never edits an existing document. Knowledge cannot define tools,
 * URLs or geometry IDs. Logos come from the user's project metadata snapshot.
 * The plant is a labelled synthetic example; its satellite context is NOT a
 * georeferenced placement of its local CAD entities.
 */
export async function reviewedProduct(method:string,input:any,workflow:any) {
  const text=String(input?.text??'');
  const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const plant=/^(crie|criar|gere|gerar|monte|montar)\s+(?:uma\s+)?planta\b/.test(normalized);
  const map=/^(crie|criar|gere|gerar|monte|montar)\s+(?:um\s+)?mapa(?:\s+novo)?\s+de\s+localizacao\b/.test(normalized);
  if(!/^atena\.preview(?:Plan|Run)$/.test(method)||(!plant&&!map))return undefined;
  if(input.projectId!==11)throw Error('Este ensaio de mapas e plantas está limitado à LT Angicos.');
  const paper=readPaper(text.match(/\bA[0-4]\b/i)?.[0].toUpperCase()??'A3');
  if(plant&&!['A3','A4'].includes(paper))throw Error('Plantas oferece A3 ou A4 nesta prévia.');
  const portrait=/\b(retrato|vertical)\b/i.test(text);
  const imagery=/imagem|sat[eé]lite|fundo/i.test(text);
  const info=input.projectInformation??{};
  const images=(['companyLogo','clientLogo'] as const).filter(key=>typeof info[key]==='string'&&info[key].startsWith('data:image/png;base64,'));
  const logos=/logos?|marcas?/i.test(text) || /logos?/i.test((input.knowledge??[]).filter((r:any)=>r.reviewStatus==='revisado').map((r:any)=>r.title).join(' '));
  if(logos&&!images.length)throw Error('Cadastre e salve pelo menos uma logo nas Informações do projeto.');
  const missing=logos&&images.length<2?' A logo do cliente ou da empresa ainda não foi cadastrada; não será inventada.':'';
  const description=(plant?'Planta de ensaio fictícia':'Novo mapa de localização')+` em ${paper} ${portrait?'retrato':'paisagem'}`+
    (imagery?(plant?', com imagem de satélite apenas como referência visual, sem vínculo de escala ao desenho':', com mapa-base de satélite georreferenciado'):'')+
    (logos?`, com ${images.length} logo(s) do cadastro do projeto`:'')+'.'+missing;
  if(method==='atena.previewPlan')return {summary:description+' Salvar como novo e abrir no Estúdio.'};
  const marks={empresa:0,cliente:0};
  if(map&&logos){
    for(const key of images){const kind=key==='companyLogo'?'empresa':'cliente';const saved=await workflow('previewProducts.brand',{projectId:11,kind,name:String(key==='companyLogo'?info.company||'Empresa do projeto':info.client||'Cliente do projeto').slice(0,80),image:info[key]},true);marks[kind]=saved.id;}
  }
  const available=await workflow('gisAnalysis.list',{projectId:11});
  const projectLayers=available.filter((item:any)=>/^(AII|AID|ADA|Eixo)\.geojson$/.test(item.name));
  if(!projectLayers.length)throw Error('Camadas do empreendimento indisponíveis.');
  const view=readStudioView({east:0,north:0,labels:true,insets:{brasil:{},regional:{}},background:imagery?'esri-imagery':'cartografico'});
  if(map){
    // Resolve the remote background before saving; no silent fake-image fallback.
    if(imagery)await prepareStudioBases(projectLayers,{paper,orientation:portrait?'portrait':'landscape',view} as any);
    const product=await workflow('previewProducts.save',{projectId:11,copy:true,product:{id:'mapa',title:'Localização · Atena · conhecimento revisado',paper,orientation:portrait?'portrait':'landscape',layerIds:projectLayers.map((item:any)=>item.id),columns:1,rows:1,overlap:0,grid:25000,marks,view}},true);
    return {studioUrl:'/projects/11?tab=products&modelo='+encodeURIComponent(product.id),message:description,createdProductId:product.id};
  }
  const doc=samplePlant('Planta de ensaio · Atena · conhecimento revisado');
  doc.paper=paper as 'A3'|'A4';doc.portrait=portrait;
  doc.author=String(info.manager||'Ensaio fictício').slice(0,80);
  const w=portrait?(paper==='A3'?297:210):(paper==='A3'?420:297);
  const h=portrait?(paper==='A3'?420:297):(paper==='A3'?297:210);
  doc.images=[];
  if(imagery){
    const context=await prepareStudioBases(projectLayers,{paper,orientation:portrait?'portrait':'landscape',view} as any);
    const data=(context as any).baseImages?.principal;
    if(!data)throw Error('Imagem de fundo indisponível; a planta não foi salva.');
    doc.images.push({id:crypto.randomUUID(),name:'Fundo de satélite · referência sem vínculo de escala ao desenho',layer:'Imagem de fundo',role:'background',data,x:9,y:9,width:w-18,height:h-52,opacity:0.65});
  }
  if(logos)images.forEach((key,i)=>doc.images!.push({id:crypto.randomUUID(),name:key==='companyLogo'?'Logo da empresa':'Logo do cliente',layer:'Logos',role:'logo',data:info[key],x:w-132+i*62,y:h-36,width:55,height:23,opacity:1}));
  const saved=await workflow('previewPlants.save',{projectId:11,plant:doc},true);
  return {studioUrl:'/projects/11?tab=plants&planta='+saved.id,message:description,createdPlantId:saved.id};
}

