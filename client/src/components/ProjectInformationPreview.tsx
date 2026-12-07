import { useState } from "react";
import { Building2, ImagePlus, Save, MapPinned, FileCheck2, AlertCircle, CheckCircle2 } from "lucide-react";

type Project = { id: number; name: string; code?: string; clientName?: string | null; description?: string | null };
type Information = { name: string; code: string; description: string; client: string; company: string; clientLogo: string; companyLogo: string; study: string; phase: string; manager: string; registration: string; process: string; crs: string; sources: string; useDefaults: boolean };

/** Codex: isolated visual preview. Metadata is saved per project in this browser;
 * it does not update the production project API or rewrite existing map products.
 * Brand images are validated raster files; originals are never overwritten.
 * Production integration must use authorized storage and versioned product defaults.
 */
export default function ProjectInformationPreview({ project }: { project: Project }) {
  const key = `geoportal-project-information-v1:${project.id}`;
  const [data, setData] = useState<Information>(() => {
    const defaults: Information = { name: project.name, code: project.code || "", description: project.description || "", client: project.clientName || "", company: "Grupo Arqueo", clientLogo: "", companyLogo: "/grupo-arqueo-logo.webp", study: "", phase: "", manager: "", registration: "", process: "", crs: "SIRGAS 2000 / UTM 24S", sources: "", useDefaults: true };
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(key) || "{}") }; } catch { return defaults; }
  });
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  // Codex: completeness is a reminder, never a validation gate. It is derived
  // from current values after reopening; saving partial records stays enabled.
  const labels: Record<Exclude<keyof Information, "useDefaults">, string> = { name: "Nome do empreendimento", code: "Código do projeto", description: "Descrição", client: "Cliente", company: "Empresa responsável", clientLogo: "Logo do cliente", companyLogo: "Logo da empresa", study: "Tipo de estudo", phase: "Fase do empreendimento", manager: "Responsável técnico", registration: "Registro profissional", process: "Processo IPHAN", crs: "Referência espacial", sources: "Fontes cartográficas" };
  const pending = (Object.keys(labels) as Array<keyof typeof labels>).filter(field => !data[field].trim());
  const incomplete = pending.length > 0;
  const change = <K extends keyof Information>(field: K, value: Information[K]) => { setData(current => ({ ...current, [field]: value })); setDirty(true); setMessage(""); };
  async function upload(field: "clientLogo" | "companyLogo", file?: File) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 4_000_000) { setMessage("Escolha PNG, JPEG ou WebP de até 4 MB."); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const ratio = Math.min(1, 600 / bitmap.width, 300 / bitmap.height);
      const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(bitmap.width * ratio)); canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      const context = canvas.getContext("2d"); if (!context) throw Error();
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
      change(field, canvas.toDataURL("image/png"));
    } catch { setMessage("Não foi possível ler esta imagem. Escolha outro arquivo."); }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(data)); setDirty(false); setMessage("Informações salvas nesta prévia. Seus mapas existentes foram preservados."); }
    catch { setMessage("Não foi possível salvar no navegador. Reduza o tamanho das imagens e tente novamente."); }
  }
  const input = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-300";
  function field(label: string, name: Exclude<keyof Information, "useDefaults">, placeholder = "") {
    return <label className="grid gap-1.5 text-sm font-medium text-slate-700">{label}<input className={input + (!data[name].trim() ? " border-orange-300 bg-orange-50/50" : "")} value={data[name]} placeholder={placeholder} onChange={event => change(name, event.target.value)} />{!data[name].trim() && <span className="text-xs font-normal text-orange-800">A completar · não impede salvar</span>}</label>;
  }
  function brand(label: string, name: "clientLogo" | "companyLogo") {
    return <div className={"rounded-xl border p-4 " + (!data[name] ? "border-orange-300 bg-orange-50/40" : "border-slate-200")}><div className="mb-3 text-sm font-semibold text-slate-800">{label}</div><div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">{data[name] ? <img alt={label} src={data[name]} className="max-h-full max-w-full object-contain"/> : <span className="flex items-center gap-2 text-sm text-slate-500"><ImagePlus size={20}/> Adicione a logo do cliente</span>}</div><div className="mt-3 flex items-center gap-4"><label className="cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50">{data[name] ? "Substituir logo" : "Carregar logo"}<input aria-label={`Carregar ${label.toLowerCase()}`} type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={event => { void upload(name, event.target.files?.[0]); event.target.value = ""; }}/></label>{data[name] && <button type="button" className="text-sm text-slate-500 hover:text-red-700" onClick={() => change(name, "")}>Remover</button>}</div><p className="mt-3 text-xs text-slate-500">PNG, JPEG ou WebP · até 4 MB · proporção preservada</p></div>;
  }
  return <div className="space-y-5 pb-8 text-slate-800">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"><div><p className="mb-1 text-xs font-semibold uppercase tracking-widest text-orange-700">Gerenciar projeto</p><h2 className="text-2xl font-semibold tracking-tight">Informações do projeto</h2><span className={"mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold " + (incomplete ? "bg-orange-100 text-orange-900" : "bg-emerald-100 text-emerald-900")}>{incomplete ? <AlertCircle size={14}/> : <CheckCircle2 size={14}/>}{incomplete ? "Cadastro incompleto" : "Cadastro preenchido"}</span><p className="mt-1 text-sm text-slate-500">Identidade, marcas e referências para os produtos cartográficos.</p></div><button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-[#b84c1b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a44115]"><Save size={16}/>{dirty ? "Salvar alterações" : "Salvar informações"}</button></header>
    <div role="status" aria-live="polite" className="text-sm text-slate-600">{message || "Prévia de configuração · dados salvos somente neste navegador."}</div>
    {incomplete && <details className="rounded-xl border border-orange-300 bg-orange-50 p-4 text-orange-950"><summary className="cursor-pointer text-sm font-semibold">{pending.length} {pending.length === 1 ? "informação a completar" : "informações a completar"} · você pode salvar e continuar depois</summary><p className="mt-2 text-sm">O laranja é um lembrete. Se um dado não se aplicar ao projeto, informe “Não se aplica”.</p><ul className="mt-3 flex flex-wrap gap-2">{pending.map(field => <li key={field} className="rounded-md border border-orange-200 bg-white px-2 py-1 text-xs">{labels[field]}</li>)}</ul></details>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="mb-5 flex items-center gap-2 text-base font-semibold"><Building2 size={19} className="text-orange-700"/> Identificação e cliente</h3><div className="grid gap-4 md:grid-cols-2"><div className="md:col-span-2">{field("Nome do empreendimento", "name")}</div>{field("Código do projeto", "code")}{field("Cliente / razão social", "client", "Informe o nome do cliente")}{field("Tipo de estudo", "study", "Ex.: avaliação de impacto arqueológico")}{field("Fase do empreendimento", "phase", "Ex.: licenciamento prévio")}<label className="grid gap-1.5 text-sm font-medium text-slate-700 md:col-span-2">Descrição<textarea className={input + (!data.description.trim() ? " border-orange-300 bg-orange-50/50" : "")} rows={3} value={data.description} onChange={event => change("description", event.target.value)} placeholder="Contexto e objetivo do projeto"/>{!data.description.trim() && <span className="text-xs font-normal text-orange-800">A completar · não impede salvar</span>}</label></div></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="mb-2 flex items-center gap-2 text-base font-semibold"><ImagePlus size={19} className="text-orange-700"/> Marcas dos produtos</h3><p className="mb-5 text-sm text-slate-500">Defina a empresa responsável e a identidade do cliente.</p><div className="mb-4">{field("Empresa responsável", "company", "Empresa do Grupo Arqueo")}</div><div className="grid gap-4 md:grid-cols-2">{brand("Logo da empresa", "companyLogo")}{brand("Logo do cliente", "clientLogo")}</div><label className="mt-5 flex items-start gap-3 rounded-lg bg-orange-50 p-3 text-sm"><input type="checkbox" className="mt-1 accent-orange-600" checked={data.useDefaults} onChange={event => change("useDefaults", event.target.checked)}/><span><strong>Usar como padrão nos novos produtos</strong><span className="mt-1 block text-slate-600">Preferência para mapas, atlas e plantas. A aplicação automática aos produtos será integrada na próxima etapa.</span></span></label></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="mb-5 flex items-center gap-2 text-base font-semibold"><FileCheck2 size={19} className="text-orange-700"/> Responsabilidade e referências</h3><div className="grid gap-4 md:grid-cols-2">{field("Responsável técnico", "manager")}{field("Registro profissional", "registration")}{field("Processo IPHAN", "process", "Número completo do processo")}{field("Sistema de coordenadas de referência", "crs")}</div><div className="mt-4">{field("Fontes e créditos cartográficos", "sources", "Instituição, base e edição utilizadas")}</div></section>
      </div>
      <aside className="space-y-4 xl:sticky xl:top-28"><div className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="flex items-center gap-2 font-semibold"><MapPinned size={18} className="text-orange-700"/> Identidade da prancha</h3><p className="mt-2 text-sm text-slate-500">Exemplo de apresentação das informações.</p><div className="mt-5 rounded-lg border border-slate-300 p-4"><div className="flex h-16 items-center justify-between gap-6 border-b pb-3">{data.companyLogo ? <img src={data.companyLogo} alt="Marca da empresa na prévia" className="max-h-full max-w-[45%] object-contain"/> : <span className="text-xs">Empresa</span>}{data.clientLogo ? <img src={data.clientLogo} alt="Marca do cliente na prévia" className="max-h-full max-w-[45%] object-contain"/> : <span className="text-xs text-slate-400">Logo do cliente</span>}</div><p className="mt-4 text-sm font-semibold">{data.name}</p><p className="mt-2 text-xs text-slate-500">{data.client || "Cliente a cadastrar"}</p><p className="mt-3 text-xs text-slate-500">{data.company} · {data.code}</p><p className="mt-2 text-xs text-slate-500">{data.manager || "Responsável a cadastrar"}</p></div></div><p className="px-2 text-xs leading-relaxed text-slate-500">Produtos já aprovados permanecem preservados. Nesta etapa, você está validando o cadastro e a apresentação dos dados.</p></aside>
    </div>
  </div>;
}

