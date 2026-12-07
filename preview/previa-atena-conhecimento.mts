/** Codex: preview-only retrieval for the atlas tool. Text is data, never code.
 * Only reviewed records may supply allowlisted defaults. Explicit user values
 * win; contradictory reviewed defaults require a human decision. No permissions,
 * URLs, SQL, tools or geometry identifiers are accepted from knowledge text.
 */
export function atlasKnowledge(text:string, records:unknown) {
  const kind=/\batlas\b/i.test(text)?"atlas":/\bplanta\b/i.test(text)?"planta":/\bmapa\b/i.test(text)?"mapa":undefined;
  if (!kind) return {text,used:[] as {id:string;title:string;source:string;updatedAt:string}[]};
  const candidates=(Array.isArray(records)?records:[]).slice(0,100).filter((r:any)=>
    r && r.reviewStatus==="revisado" && typeof r.id==="string" && typeof r.title==="string" &&
    typeof r.content==="string" && r.content.length<=16000 && (kind==="atlas" ? /atlas/i.test(r.title+" "+r.content) : !/atlas linear|atlas de empreendimentos/i.test(r.title) && /folha|orienta[çc][ãa]o padr[ãa]o|logos|simbologia.*mapas-base/i.test(r.title)));
  const values:{paper:Set<string>;scale:Set<number>;orientation:Set<string>}={paper:new Set(),scale:new Set(),orientation:new Set()};
  const used=[] as {id:string;title:string;source:string;updatedAt:string}[];
  for(const r of candidates){
    // Only the instruction section supplies defaults; examples and caveats do not.
    const body=r.content.split(/COMO PROCEDER|LIMITES E PENDÊNCIAS/i)[0];
    const paper=body.match(/\bA[0-4]\b/i)?.[0].toUpperCase();
    const scale=body.match(/\b1\s*:\s*(\d+(?:\.\d{3})*)\b/)?.[1];
    const orientation=/paisagem|horizontal/i.test(body)?"paisagem":/retrato|vertical/i.test(body)?"retrato":undefined;
    if(paper)values.paper.add(paper);
    if(scale){const n=Number(scale.replaceAll(".",""));if(Number.isInteger(n)&&n>=100&&n<=10000000)values.scale.add(n);}
    if(orientation)values.orientation.add(orientation);
    if(paper||scale||orientation||/\bADA\b/.test(body)||/logos/i.test(r.title)) used.push({id:r.id.slice(0,100),title:r.title.slice(0,120),source:String(r.source??"").slice(0,1000),updatedAt:String(r.updatedAt??"").slice(0,80)});
  }
  let prepared=text;
  const fields=[['paper',/\ba[0-4]\b/i],['scale',/\b1\s*:\s*\d/],['orientation',/\b(paisagem|horizontal|retrato|vertical)\b/i]] as const;
  for(const [field,explicit] of fields){
    if(explicit.test(text))continue;
    if(values[field].size>1)throw Error("Há orientações revisadas conflitantes para "+field+". Revise a base ou informe o parâmetro no pedido.");
    const value=[...values[field]][0];if(value!==undefined)prepared+=" "+(field==="scale"?"1:"+value:value);
  }
  return {text:prepared,used};
}

