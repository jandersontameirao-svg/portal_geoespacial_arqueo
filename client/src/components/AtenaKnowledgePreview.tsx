import { useState } from "react";
import manual from "../../../config/atena/manual-geoportal-revisao-v1.json";
import { BookOpen, Plus, Save } from "lucide-react";

type Knowledge = { reviewStatus?:string; id:string; title:string; category:string; content:string; source:string; updatedAt:string };
const storageKey = "geoportal-atena-knowledge-preview-v1";

/** Codex: local knowledge authoring preview, not model fine-tuning.
 * Entries remain in this browser. Production retrieval must preserve source,
 * user/project authorization and distinguish user guidance from trusted facts.
 * Saving an entry never executes its content or grants tools/permissions.
 */
export default function AtenaKnowledgePreview() {
  const empty = ():Knowledge => ({id:"",title:"",category:"Orientação de trabalho",content:"",source:"",updatedAt:""});
  const [entries,setEntries]=useState<Knowledge[]>(()=>{try {const data=JSON.parse(localStorage.getItem(storageKey)||"[]");return Array.isArray(data)?data:[];}catch{return [];}});
  const [draft,setDraft]=useState<Knowledge>(empty);
  const [message,setMessage]=useState("");
  const [search,setSearch]=useState("");
  // Codex: explicit, idempotent import. Never overwrite human-edited records.
  function importManual(){
    const ids=new Set(entries.map(entry=>entry.id));
    const additions=manual.entries.filter(entry=>!ids.has(entry.id));
    if(persist([...entries,...additions])){setDraft(additions[0]??entries.find(entry=>entry.id.startsWith("manual-v1-"))??empty());setMessage(`${additions.length} registros adicionados para revisão. Registros existentes foram preservados.`);}
  }
  const filtered=entries.filter(entry=>(entry.title+" "+entry.category).toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));

  const input="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-300";
  function persist(next:Knowledge[]){try{localStorage.setItem(storageKey,JSON.stringify(next));setEntries(next);return true;}catch{setMessage("Não foi possível salvar neste navegador. Tente reduzir o conteúdo.");return false;}}
  function save(){if(!draft.title.trim()||!draft.content.trim()){setMessage("Preencha um título e o que a Atena deve aprender.");return;}const item={...draft,id:draft.id||crypto.randomUUID(),title:draft.title.trim(),content:draft.content.trim(),updatedAt:new Date().toISOString()};if(persist([...entries.filter(entry=>entry.id!==item.id),item])){setDraft(item);setMessage("Conhecimento salvo nesta prévia. Registros revisados podem orientar mapas, atlas e plantas; os demais permanecem fora da consulta.");}}
  return <section className="rounded-xl border border-orange-200 bg-white p-5 text-slate-800" aria-label="Ensinar a Atena">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-xl font-semibold"><BookOpen size={21} className="text-orange-700"/> Ensinar a Atena</h2><p className="mt-1 text-sm text-slate-500">Registre padrões, orientações e conhecimento da sua equipe.</p></div><button type="button" onClick={()=>{setDraft(empty());setMessage("");}} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><Plus size={16}/>Novo conhecimento</button></header>
    <p className="my-4 rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-900">Prévia: os pedidos de mapas, atlas e plantas consultam somente registros marcados como Revisado neste navegador. A Atena informa quais orientações consultou; as demais operações ainda não estão conectadas a esta base. Isso não modifica o modelo de IA.</p>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-slate-50 p-3"><div><strong className="text-sm">Manual do Geoportal · versão 1</strong><p className="mt-1 text-xs text-slate-500">29 regras e procedimentos · 07/12/2026 · separados por origem e pendências</p></div><button type="button" className="rounded-lg border bg-white px-3 py-2 text-sm font-medium" onClick={importManual}>Importar manual para revisão</button></div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]"><div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1.5 text-sm font-medium">Título<input className={input} maxLength={120} placeholder="Ex.: padrão de atlas para linhas de transmissão" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label className="grid gap-1.5 text-sm font-medium">Tipo de conhecimento<select className={input} value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{["Orientação de trabalho","Padrão cartográfico","Conhecimento técnico","Correção de resposta"].map(category=><option key={category}>{category}</option>)}</select></label></div>
      <label className="grid gap-1.5 text-sm font-medium">O que a Atena deve aprender?<textarea className={input} rows={12} maxLength={16000} placeholder="Descreva a orientação, quando ela se aplica e o resultado esperado. Ex.: em atlas de empreendimentos lineares, começar em 1:4.500 com foco na ADA, mantendo a escala ajustável." value={draft.content} onChange={e=>setDraft({...draft,content:e.target.value})}/></label>
      <label className="grid gap-1.5 text-sm font-medium">Fonte ou referência <span className="text-xs font-normal text-slate-500">Informe o documento, endereço ou responsável pela orientação.</span><input className={input} maxLength={1000} placeholder="Ex.: procedimento aprovado pela equipe, revisão e data" value={draft.source} onChange={e=>setDraft({...draft,source:e.target.value})}/></label>
      <p className="text-xs text-slate-500">Orientações da equipe devem permanecer identificadas como orientações. Dados de sítios e outras afirmações técnicas precisam de fonte confirmada.</p>
      <label className="flex items-start gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm"><input type="checkbox" className="mt-1 accent-orange-600" checked={draft.reviewStatus==="revisado"} onChange={e=>setDraft({...draft,reviewStatus:e.target.checked?"revisado":"a_revisar"})}/><span>Revisei este conteúdo e suas ressalvas. <span className="block text-xs text-slate-500">Salve para registrar a revisão. Isso não publica nem ativa a orientação.</span></span></label>
      <div className="flex items-center gap-3"><button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-[#b84c1b] px-4 py-2 text-sm font-semibold text-white"><Save size={16}/>Salvar conhecimento</button>{draft.id&&<button type="button" className="text-sm text-slate-500" onClick={()=>{if(persist(entries.filter(entry=>entry.id!==draft.id))){setDraft(empty());setMessage("Conhecimento removido da prévia.");}}}>Remover</button>}</div><p role="status" aria-live="polite" className="text-sm text-orange-900">{message}</p>
    </div><aside className="rounded-lg border bg-slate-50 p-3"><h3 className="text-sm font-semibold">Conhecimentos cadastrados ({entries.length})</h3>{!entries.length&&<p className="mt-3 text-sm text-slate-500">Cadastre a primeira orientação para revisar a base.</p>}<label className="mt-3 block text-xs">Buscar conhecimento<input className={input} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Título ou categoria"/></label><p className="mt-2 text-xs text-slate-500">{entries.filter(entry=>entry.reviewStatus!=="revisado").length} para revisão</p><ul className="mt-3 max-h-[650px] space-y-2 overflow-y-auto">{filtered.map(entry=><li key={entry.id}><button type="button" onClick={()=>{setDraft(entry);setMessage("");}} className="w-full rounded-lg border bg-white p-3 text-left"><strong className="block text-sm">{entry.title}</strong><span className={"mt-1 inline-block rounded px-1.5 py-0.5 text-xs "+(entry.reviewStatus==="revisado"?"bg-emerald-100 text-emerald-900":"bg-orange-100 text-orange-900")}>{entry.reviewStatus==="revisado"?"Revisado":"A revisar"}</span><span className="mt-1 block text-xs text-slate-500">{entry.category} · {new Date(entry.updatedAt).toLocaleDateString("pt-BR")}</span></button></li>)}</ul></aside></div>
  </section>;
}

