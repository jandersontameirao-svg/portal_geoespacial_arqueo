import { reviewedProduct } from "./previa-atena-produtos.mts";
import { atlasKnowledge } from "./previa-atena-conhecimento.mts";
import config from "./previa-geoportal/vite.local-visual.config";
import { download, downloadVector, projectSearchEntries, workflow } from "./previa-local-fluxos.mts";
import { rasterArtifact } from "./previa-local-raster.mts";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { studioLayerRequirements, readLayout, readOrientation, readPaper, readScale, readStudioView } from "./previa-layout.mts";
import { ibgeSearchEntries, readIbgeLayer } from "./previa-ibge-dados.mts";
import { atlasAngicos, atlasView, developmentsAiiPdf, planSheets, corridorAtlas, corridorSheets, studioReview, pranchaAngicos, printMapBiomas, printTerrain, prepareStudioBases } from "./previa-raster/angicos/prancha.mts";

const arqueoA2Renderer = readFileSync(new URL("./previa-raster/composicao-a2.ts.txt", import.meta.url), "utf8");
const arqueoA2Seeds = [
  { id: "arqueo-a2-localizacao", name: "Grupo Arqueo A2 · Localização (RAIPA 11)", description: "Folha de localização com dois quadros de situação." },
  { id: "arqueo-a2-detalhe", name: "Grupo Arqueo A2 · Detalhe (Canteiro Chinelo)", description: "Folha de detalhe com três quadros de situação." },
].map(seed => ({ ...seed, config: { version: 1, signature: seed.id, paper: "A2", orientation: "landscape",
  elements: { legend: true, grid: true, north: true, frame: true, scale: true } } }));

const date = "2026-11-12T12:00:00.000Z";
const normalizeSearch = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, " ").trim();
let places: ReturnType<typeof indexPlaces> | undefined;

function indexPlaces() {
  return Array.from(ibgeSearchEntries(), item => ({
    item, title: normalizeSearch(item.title), qualified: normalizeSearch(item.title + " " + (item.uf ?? "")),
    words: normalizeSearch(item.title + " " + item.detail).split(" "),
  }));
}
const user = { id: 1, name: "Usuário de demonstração", email: "demo@example.invalid", role: "admin", createdAt: date };
const responses: Record<string, unknown> = {
  "auth.me": user,
  "atena.status": { ai: {configured:false}, mode:"preview-tools" },
  "admin.listUsers": [user],
  "users.list": [user],
  "admin.getMetrics": { totalUsers: 1, totalProjects: 1, totalFiles: 0, recentActivity: [] },
  "admin.getActivityStats": [],
  "mfa.getStatus": { enabled: false, mfaEnabled: false },
  "backup.status": { enabled: false, configured: false },
  "gisDiagnostics.getStatus": { services: [] },
};

const demoApi = {
  name: "geoportal-local-demo",
  enforce: "pre" as const,
  load(this: { addWatchFile(path: string): void }, id: string) {
    if (id.replaceAll("\\", "/").endsWith("/pages/PreviewConnections.tsx")) {
      return readFileSync(new URL("./previa-conexoes.tsx", import.meta.url), "utf8");
    }
    if (id.replaceAll("\\", "/").endsWith("/pages/PreviewPlants.tsx")) {
      const source = new URL("./previa-plantas.tsx", import.meta.url);
      const model = new URL("./previa-plantas.mts", import.meta.url);
      this.addWatchFile(fileURLToPath(source));
      this.addWatchFile(fileURLToPath(model));
      return readFileSync(model,"utf8")+"\n"+readFileSync(source,"utf8");
    }
    if (id.replaceAll("\\", "/").endsWith("/pages/PreviewMapProducts.tsx")) {
      const source = new URL("./previa-produtos.tsx", import.meta.url);
      this.addWatchFile(fileURLToPath(source));
      return readFileSync(new URL("./previa-layout.mts", import.meta.url), "utf8") + "\n" + readFileSync(source, "utf8");
    }
    if (id.replaceAll("\\", "/").endsWith("/components/PreviewIbgeLayers.tsx")) {
      const source = new URL('./previa-ibge.tsx', import.meta.url);
      this.addWatchFile(fileURLToPath(source));
      return readFileSync(source, "utf8");
    }
  },
  resolveId(id: string, importer?: string) {
    if (id === "./PreviewConnections.tsx" && importer) return importer.replace(/[^/\\]+$/, "PreviewConnections.tsx");
    if (id === "./PreviewPlants.tsx" && importer) return importer.replace(/[^/\\]+$/, "PreviewPlants.tsx");
    if (id === "./PreviewMapProducts.tsx" && importer) return importer.replace(/[^/\\]+$/, "PreviewMapProducts.tsx");
    if (id === "./PreviewIbgeLayers.tsx" && importer) return importer.replace(/[^/\\]+$/, "PreviewIbgeLayers.tsx");
  },
  transform(source: string, id: string) {
    const path = id.replaceAll("\\", "/");
    if (path.endsWith("/components/CoordinateSearch.tsx")) {
      return readFileSync(new URL("./previa-busca.tsx", import.meta.url), "utf8");
    }
    if (path.endsWith("/pages/BaseLayers.tsx")) {
      return `import PreviewConnections from "./PreviewConnections.tsx";
        export default function BaseLayers() {
          return <main className="container mx-auto px-4 py-6">
            <h1 className="mb-4 text-2xl font-bold">Gestão e Conexões</h1>
            <PreviewConnections />
          </main>;
        }`;
    }
    // Codex: knowledge authoring stays isolated in the preview, with explicit retrieval status.
    if (path.endsWith("/pages/Atena.tsx")) {
      return 'import AtenaKnowledgePreview from "../components/AtenaKnowledgePreview";\n' + source.replace('      <AtenaPanel', '      <AtenaKnowledgePreview />\n      <AtenaPanel');
    }
    if (path.endsWith("/components/AtenaChatWidget.tsx")) {
      return source
        .replace("  const interpret = trpc.atena.interpret.useMutation();", `  const utils = trpc.useUtils();
  const [previewPlan, setPreviewPlan] = useState<{ projectId: number; text: string; summary: string } | null>(null);
  const [previewResult,setPreviewResult] = useState<{projectId:number; url:string}>();
  const workspaceParams = new URLSearchParams(search);
  const workspaceTab = workspaceParams.get("tab");
  const [previewDownload, setPreviewDownload] = useState<{ projectId: number; url: string; name: string; inline?:boolean } | null>(null);
  const localAtena = async (method: "previewPlan" | "previewRun", id: number, text: string) => {
    let knowledge = [];
    try { knowledge = JSON.parse(localStorage.getItem("geoportal-atena-knowledge-preview-v1") || "[]").filter((record:any) => record.reviewStatus === "revisado"); } catch { /* No knowledge means existing defaults. */ }
    let projectInformation:any = {};
    try {
      const saved=JSON.parse(localStorage.getItem("geoportal-project-information-v1:"+id)||"{}");
      projectInformation={company:saved.company,client:saved.client,manager:saved.manager};
      for(const key of ["companyLogo","clientLogo"]) {
        if(!saved[key])continue;
        const bitmap=await createImageBitmap(await (await fetch(saved[key])).blob());
        const ratio=Math.min(1,480/bitmap.width,240/bitmap.height);
        const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
        canvas.getContext("2d")!.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();projectInformation[key]=canvas.toDataURL("image/png");
      }
    } catch { /* Missing logos are reported by the tool instead of invented. */ }
    const response = await fetch("/api/trpc/atena." + method, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ json: { projectId: id, text, knowledge, projectInformation, workspace:{tab:workspaceTab,layerId:Number(workspaceParams.get("camada")),modelId:workspaceParams.get("modelo")} } }),
    });
    const payload = await response.json();
    if (!response.ok || payload.error) throw new Error(payload.error?.json?.message ?? "Operação indisponível.");
    return payload.result.data.json;
  };
  const runPreviewPlan = async () => {
    if (!previewPlan || working.current || previewPlan.projectId !== (currentProject.current ?? 0)) return;
    const action = previewPlan;
    working.current = true; setBusy(true); setPreviewPlan(null);
    try {
      const result = await localAtena("previewRun", action.projectId, action.text);
      if (result.iphanDevelopments) {
        setPreviewResult({projectId:action.projectId,url:"/projects/"+action.projectId+"?tab=map&painel=resultados"});
        await Promise.all([utils.gisAnalysis.list.invalidate(),utils.files.list.invalidate(),utils.layers.list.invalidate()]);
        append(result.message);
        return;
      }
      if (result.iphanCrossing) {
        append(result.message);
        if (result.studioUrl) {
          try { sessionStorage.setItem("preview-atena-studio-result", JSON.stringify({url:result.studioUrl,message:result.message})); }
          catch { /* Studio navigation also works without session storage. */ }
          window.location.assign(result.studioUrl);
        } else {
          setPreviewResult({projectId:action.projectId,url:"/projects/"+action.projectId+"?tab=map&painel=resultados"});
          await Promise.all([utils.gisAnalysis.list.invalidate(),utils.files.list.invalidate(),utils.layers.list.invalidate()]);
        }
        return;
      }
      if (result.knowledgeMessage) {
        append(result.knowledgeMessage);
        return;
      }
      if (result.drawingSaved) {
        await utils.geometries.list.invalidate({projectId:action.projectId});
        append(result.message);
        return;
      }
      if (result.connectionChanged) {
        window.dispatchEvent(new Event("preview-connections-changed"));
        append(result.message);
        return;
      }
      if (result.studioUrl) { append(result.message); window.location.assign(result.studioUrl); return; }
      if (result.url) {
        if (currentProject.current === action.projectId) setPreviewDownload({ ...result, projectId: action.projectId });
        return;
      }
      await Promise.all([utils.gisAnalysis.list.invalidate(), utils.files.list.invalidate(), utils.layers.list.invalidate()]);
      if (Number.isSafeInteger(result.id)) setPreviewResult({projectId:action.projectId,url:"/projects/"+action.projectId+"?tab=map&painel=resultados&camada="+result.id});
      append(result.name + " — " + result.result.output.features.length + " feição(ões) salvas no projeto.");
    } catch (error) { append(errorText(error)); }
    finally { working.current = false; if (mounted.current) setBusy(false); }
  };
  const interpret = trpc.atena.interpret.useMutation();`)
        .replace('const invalidateContext = () => { revision.current++;', 'const invalidateContext = () => { setPreviewPlan(null); setPreviewDownload(null); revision.current++;')
        .replace('setDraft(""); setPending(null); const token', 'setDraft(""); setPending(null); setPreviewPlan(null); const token')
        .replace('      const command = classifyAtenaChatCommand(text);', `      if (projectId && /sitios?/i.test(text.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")) && /eixo/i.test(text) && /\\d+\\s*km/i.test(text)) {
        const result = await localAtena("previewPlan",projectId,text);
        if (mounted.current && token === revision.current) setPreviewPlan({projectId,text,summary:result.summary});
        return;
      }
      const iphanQuestion = /^(?:guardar|consultar|conferir tipologia d[eo]|qual a tipologia d[eo])\\s+s[ií]tio\\b/i.test(text.trim());
      if (projectId && /^(?:qual|que) (?:camada|produto|mapa) .*(?:abert[oa]|selecionad[oa])/i.test(text.trim())) {
        const result = await localAtena("previewRun",projectId,text);
        if (mounted.current && token === revision.current) append(result.knowledgeMessage);
        return;
      }
      const iphanCrossing = /\\b(cruzar|cruze|cruzamento|intersectar|intersecte)\\b/i.test(text) &&
        /\\biphan\\b/i.test(text) && /\\b(ada|aid|aii)\\b/i.test(text);
      const regionalSelection = /\\b(selecione|selecionar|mostre|mostrar|exiba|exibir)\\b/i.test(text) &&
        /\\bprojetos\\b/i.test(text) && /regi[aã]o|entorno|vizinhos|pr[oó]ximos|\\baii\\b/i.test(text);
      if (/\\bempreendimentos?\\b/i.test(text) && /\\baii\\b/i.test(text)) {
        const id = projectId ?? 0;
        const showOnMap = /\\bmapa principal\\b/i.test(text);
        const result = await localAtena(showOnMap ? "previewRun" : "previewPlan",id,text);
        if (mounted.current && token === revision.current) {
          if (result.mapUrl) window.location.assign(result.mapUrl);
          else setPreviewPlan({projectId:id,text,summary:result.summary});
        }
        return;
      }
      if (regionalSelection) {
        const id = projectId ?? 0;
        const result = await localAtena("previewRun",id,text);
        if (mounted.current && token === revision.current) {
          append(result.message);
          utils.projectSelection.get.setData(undefined,result.ids);
          if (window.location.pathname === "/") {
            window.dispatchEvent(new CustomEvent("preview-project-selection",{detail:result.ids}));
          } else {
            window.location.assign("/?projectId="+result.referenceId);
          }
        }
        return;
      }
      if (iphanCrossing) {
        if (!projectId) { await showProjects(); return; }
        const result = await localAtena("previewPlan",projectId,text);
        if (mounted.current && token === revision.current) setPreviewPlan({projectId,text,summary:result.summary});
        return;
      }
      if (iphanQuestion) {
        const id = projectId ?? 0;
        const saving = /^guardar\\b/i.test(text.trim());
        const result = await localAtena(saving ? "previewPlan" : "previewRun", id, text);
        if (mounted.current && token === revision.current) {
          if (result.knowledgeMessage) append(result.knowledgeMessage);
          else setPreviewPlan({ projectId:id, text, summary:result.summary });
        }
        return;
      }
      const newLocationMap = /^(?:crie|criar|gere|gerar|monte|montar)\\s+(?:(?:um|o)\\s+)?mapa\\s+(?:novo\\s+)?de\\s+localiza[çc][ãa]o\\b/i.test(text.trim());
      if (/^(?:crie|criar|gere|gerar|monte|montar)\\s+(?:uma\\s+)?planta\\b/i.test(text.trim()) || /^(?:criar|crie) planta fict[ií]cia/i.test(text.trim()) || newLocationMap || /^(criar camada|cadastrar fonte|ligar fonte|desligar fonte|montar modelo|(?:guardar|consultar)\\\\s+s[ií]tio|(?:criar|crie|gere|gerar)\\s+(?:a\\s+)?(?:ada|aid|aii|ponto|linha|pol[ií]gono))\\b/i.test(text.trim()) ||
        (/\\b(buffer|malha|a2|atlas)\\b/i.test(text) && !/^abrir atlas[.!]?$/i.test(text))) {
        if (!projectId) { await showProjects(); return; }
        const result = await localAtena("previewPlan", projectId, text);
        if (mounted.current && token === revision.current) setPreviewPlan({ projectId, text, summary: result.summary });
        return;
      }
      const command = classifyAtenaChatCommand(text);`)
        .replace('        {visiblePlan &&', `        {previewDownload && previewDownload.projectId === projectId && <Button asChild size="sm"><a href={previewDownload.url} download={!previewDownload.inline} target={previewDownload.inline ? "_blank" : undefined} rel={previewDownload.inline ? "noopener" : undefined}>{previewDownload.name}</a></Button>}
        {previewResult?.projectId === projectId && previewResult && <Button size="sm" variant="outline" onClick={() => {setOpen(false);navigate(previewResult.url);}}>Abrir resultado no mapa</Button>}
        {previewPlan?.projectId === (projectId ?? 0) && previewPlan && <div className="space-y-2 rounded border bg-card p-3 text-sm">
          <p>{previewPlan.summary}</p>
          <Button size="sm" disabled={busy} onClick={() => void runPreviewPlan()}>Confirmar e executar</Button>
          <Button size="sm" variant="ghost" onClick={() => setPreviewPlan(null)}>Descartar plano</Button>
        </div>}
        {visiblePlan &&`);
    }
    if (path.endsWith("/pages/ProjectDetail.tsx")) {
      source = 'import ProjectInformationPreview from "../components/ProjectInformationPreview";\n' + source;
      source = source.replace(/(<TabsContent value="overview"[^>]*>)[\s\S]*?(<\/TabsContent>)/, '$1<ProjectInformationPreview key={project.id} project={project}/>$2');
      return source
        .replace('  const { data: members,', `  useEffect(() => {
    if (!project || project.id !== projectId || !user?.id) return;
    try {
      const key = "preview-recent-projects:" + user.id;
      const recent = JSON.parse(localStorage.getItem(key) || "[]") as number[];
      localStorage.setItem(key, JSON.stringify([projectId, ...recent.filter(id => id !== projectId)].slice(0, 100)));
    } catch { /* Navigation still works without browser storage. */ }
  }, [project?.id, projectId, user?.id]);
  const { data: members,`)
        .replace('<CardDescription>Usuários com acesso a este projeto</CardDescription>', `<CardDescription>Usuários com acesso a este projeto</CardDescription>
                    {user?.role === "admin" && <Link href={"/invitations?fromProject=" + projectId} className="mt-2 inline-block text-sm underline">Convidar novo usuário ao portal</Link>}`)
        .concat('\nimport PreviewMapProducts from "./PreviewMapProducts.tsx";\nimport PreviewPlants from "./PreviewPlants.tsx";')
        .replace('projectTabs.has(tab)', '(projectTabs.has(tab) || tab === "products" || tab === "plants")')
        .replace(/        \{\/\* Header \*\/\}[\s\S]*?(?=        \{\/\* Tabs \*\/\})/, () => "        <div className=\"preview-project-header sticky top-0 z-30 mb-3 shrink-0 rounded-xl border border-white/10 px-4 py-3 text-white shadow-sm sm:px-5\">\n          <style>{\".preview-project-header{background:#182523}.preview-project-action{background:#b84c1b;color:white}.preview-project-action:hover{background:#a44115}.preview-file-card{padding:0;gap:0}.preview-file-row{display:grid;gap:8px}.preview-file-actions{display:flex;gap:8px;flex-wrap:wrap}@media(min-width:640px){.preview-file-row{grid-template-columns:minmax(0,1fr) auto;align-items:center}.preview-file-row>details{grid-column:1/-1}}@media(min-width:1024px){.preview-map-split{grid-template-columns:minmax(0,1fr) 300px}}\"}</style>\n          <div className=\"flex flex-wrap items-center justify-between gap-2\">\n            <Link href=\"/projects\" className=\"inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:underline\"><ArrowLeft size={14}/> Projetos</Link>\n            <div className=\"flex flex-wrap items-center gap-2\">\n              <a className=\"rounded-md px-2 py-1.5 text-xs text-emerald-100 hover:bg-white/10\" href={\"/?projectId=\"+projectId+\"&voltar=\"+encodeURIComponent(activeTab)}>Ver no mapa geral</a>\n              <details className=\"relative\">\n                <summary className=\"cursor-pointer rounded-md border border-white/25 px-3 py-1.5 text-xs\">Gerenciar projeto</summary>\n                <div className=\"absolute right-0 top-full z-40 mt-2 grid min-w-44 rounded-lg border bg-background p-1 text-sm text-foreground shadow-lg\">\n                  {[[\"overview\",\"Informações\"],[\"members\",\"Membros\"],[\"history\",\"Histórico\"]].map(([id,label]) =>\n                    <button type=\"button\" key={id} aria-current={activeTab === id ? \"page\" : undefined}\n                      className=\"rounded px-3 py-2 text-left hover:bg-accent\"\n                      onClick={event => {event.currentTarget.closest(\"details\")?.removeAttribute(\"open\");handleTabChange(id);}}>{label}</button>)}\n                </div>\n              </details>\n              <button type=\"button\" className=\"inline-flex items-center gap-1.5 rounded-md preview-project-action px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#a44115]\"\n                onClick={() => window.dispatchEvent(new Event(\"studio-open-atena\"))}><Sparkles size={14}/> Atena</button>\n            </div>\n          </div>\n          <div className=\"mt-2 flex flex-wrap items-center gap-x-3 gap-y-1\">\n            <h1 className=\"text-xl font-semibold tracking-tight sm:text-2xl\">{project.name}</h1>\n            <Badge className=\"bg-white/10 text-white\">{project.status === \"active\" ? \"Ativo\" : project.status === \"completed\" ? \"Concluído\" : \"Arquivado\"}</Badge>\n            <span className=\"text-xs text-emerald-100\">{project.code}</span>\n          </div>\n        </div>\n")
        .replace(/<TabsList[\s\S]*?<\/TabsList>/, () => "          <TabsList className=\"sticky top-[5.5rem] z-20 flex h-auto w-full shrink-0 justify-start gap-1 overflow-x-auto rounded-lg border bg-background p-1\">\n            <TabsTrigger value=\"files\" className=\"gap-2\"><Upload size={16}/> Arquivos</TabsTrigger>\n            <TabsTrigger value=\"map\" className=\"gap-2\"><Map size={16}/> Mapa &amp; Análise</TabsTrigger>\n            {projectId === 11 && <TabsTrigger value=\"products\" className=\"gap-2\"><FileText size={16}/> Mapas e Atlas</TabsTrigger>}\n            <TabsTrigger value=\"plants\" className=\"gap-2\"><FileText size={16}/> Estúdio de Plantas</TabsTrigger>\n          </TabsList>")
        .replace(/<TabsContent value="files"[\s\S]*?<\/TabsContent>/, () => "          <TabsContent value=\"files\" className=\"mt-0\">\n            <section aria-label=\"Arquivos do projeto\" className=\"rounded-xl border bg-background p-4 sm:p-5\">\n              <div className=\"mb-4 flex flex-wrap items-center justify-between gap-3\">\n                <div><h2 className=\"text-lg font-semibold\">Arquivos</h2><p className=\"text-sm text-muted-foreground\">Documentos e dados geoespaciais do projeto</p></div>\n                {canEdit && <button type=\"button\" aria-expanded={previewUploadOpen} onClick={() => setPreviewUploadOpen(value => !value)}\n                  className=\"inline-flex items-center gap-2 rounded-md preview-project-action px-3 py-2 text-sm font-semibold text-white\"><Upload size={16}/>{previewUploadOpen ? \"Fechar envio\" : \"Adicionar arquivo\"}</button>}\n              </div>\n              {canEdit && previewUploadOpen && <div className=\"mb-4 rounded-lg border p-3\">\n                <FileUpload projectId={projectId} onUploadComplete={() => {\n                  void previewUtils.files.list.invalidate({projectId});\n                  void previewUtils.gisAnalysis.list.invalidate({projectId});\n                  void previewUtils.raster.listForMap.invalidate({projectId});\n                }}/>\n              </div>}\n              <FileList projectId={projectId} canEdit={canEdit} />\n            </section>\n          </TabsContent>")
        .replace("  const { data: members,", "  const [previewUploadOpen,setPreviewUploadOpen] = useState(false);\n  const previewUtils = trpc.useUtils();\n  const { data: members,")
        .replace('<TabsContent value="map" className={isMapWorkspace ? "mt-0 min-h-0 flex-1" : "space-y-6"}>', '<TabsContent forceMount value="map" className="mt-0 min-h-0 flex-1" style={{display:activeTab === "map" ? undefined : "none"}}>')
        .replace('<TabsContent value="history"', '{projectId === 11 && <TabsContent forceMount value="products" className="mt-0" style={{display:activeTab === "products" ? undefined : "none"}}><PreviewMapProducts /></TabsContent>}<TabsContent value="plants"><PreviewPlants projectId={projectId}/></TabsContent><TabsContent value="history"')
        .replace(/<TabsTrigger value="overview" className="gap-2">([\s\S]*?)<\/TabsTrigger>/, '<a className="inline-flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-1 text-sm font-medium hover:bg-background focus-visible:outline-ring" href={"/?projectId=" + projectId + "&voltar=" + encodeURIComponent(activeTab)}>$1</a>')
        .replace('new Date(project.updatedAt)', 'new Date(project.updatedAt ?? project.createdAt)');
    }
    if (path.endsWith("/components/FileUpload.tsx")) {
      return source
        .replace('  const [tiffMode, setTiffMode]', '  const [pendingTiffBatch,setPendingTiffBatch] = useState<File[]>([]);\n  const [tiffMode, setTiffMode]')
        .replace('(files: FileList | null)', '(files: FileList | File[] | null)')
        .replace('    const files = e.dataTransfer.files;\n    handleFiles(files);', '    stageFiles(Array.from(e.dataTransfer.files));')
        .replace('  const handleFileInputChange =', `  const stageFiles = (files:File[]) => {
    if (files.some(file => resolveTiffUpload(file,tiffMode).isTiff)) setPendingTiffBatch(files);
    else void handleFiles(files);
  };
  const handleFileInputChange =`)
        .replace('    handleFiles(e.target.files);', '    stageFiles(Array.from(e.target.files ?? []));\n    e.target.value="";')
        .replace('<div className="rounded border p-3 space-y-2">', '{pendingTiffBatch.length > 0 && <div className="rounded border p-3 space-y-2">')
        .replace('      {/* Área de Drop */}', `      }
      {pendingTiffBatch.length > 0 && <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>{pendingTiffBatch.length} arquivo(s) selecionado(s)</span>
        <Button size="sm" onClick={() => {const files=pendingTiffBatch;setPendingTiffBatch([]);void handleFiles(files);}}>Enviar arquivos selecionados</Button>
        <Button size="sm" variant="ghost" onClick={() => setPendingTiffBatch([])}>Cancelar seleção</Button>
      </div>}
      {/* Área de Drop */}`)
        .replace('className="p-8 text-center"','className="p-4 text-center"');
    }
    if (path.endsWith("/components/FileList.tsx")) {
      return 'import { Link } from "wouter";\nimport { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";\n' +
        source.replace('  const downloadMutation', '  const [fileSearch,setFileSearch] = useState("");\n  const downloadMutation')
        .replace('<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">', `<label className="block text-sm font-medium">Buscar arquivos
          <input className="mt-1 block w-full rounded-md border bg-background px-3 py-2 sm:max-w-sm" value={fileSearch}
            onChange={event => setFileSearch(event.target.value)} placeholder="Nome ou tipo de arquivo" />
        </label><div className="mt-3 grid gap-2">`)
        .replace('files.map((file)', 'files.filter(file => (file.name+" "+file.fileType).toLowerCase().includes(fileSearch.trim().toLowerCase())).map((file)')
        .replace('className="hover:shadow-md transition-shadow"', 'className="preview-file-card shadow-none hover:bg-accent/30"')
        .replace('<CardContent className="p-4">', '<CardContent className="preview-file-row p-3">')
        .replace('<div className="mt-1 space-y-1">', '<div className="mt-1 flex flex-wrap items-center gap-2">')
        .replace('<div className="mt-4 flex gap-2">', `<div className="preview-file-actions items-start">
          {(file as {previewMapReady?:boolean}).previewMapReady && <Button asChild size="sm" variant="outline"><Link href={"/projects/"+projectId+"?tab=map&camada="+file.id}>Abrir no mapa</Link></Button>}`)
        .replace(/<Button\s+size="sm"\s+variant="outline"\s+className="flex-1"\s+onClick=\{\(\) => handleDownload\(file.id\)\}[\s\S]*?<\/Button>/, original => `{(file as { exportFormats?: string[] }).exportFormats?.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="flex-1" aria-label={"Baixar " + file.name}>
                <Download className="mr-1 size-3" /> Baixar ▾
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onSelect={() => handleDownload(file.id)}>Arquivo original</DropdownMenuItem>
              {Object.entries({shp:"Shapefile (.zip)", kml:"KML (.kml)", gpx:"GPX (.gpx)", geojson:"GeoJSON (.geojson)"}).map(([format, label]) =>
                (file as { exportFormats?: string[] }).exportFormats?.includes(format) &&
                <DropdownMenuItem key={format} asChild><a href={"/previa/vetores/" + projectId + "/" + file.id + "/" + format} download>{label}</a></DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : ${original}}`);
    }
    if (path.endsWith("/shared/mapPrintLayouts.ts")) {
      return source
        .replace("  A3:", "  A2: { width: 420, height: 594 },\n  A3:")
        .replace('= "vista-livre" | "tecnico" | "apresentacao";',
          '= "vista-livre" | "tecnico" | "apresentacao" | "arqueo-a2-localizacao" | "arqueo-a2-detalhe";')
        .replace(/\];(\r?\n)const isRecord/, (_, newline) =>
          arqueoA2Seeds.map(seed => "  " + JSON.stringify(seed) + ",").join(newline) + newline + "];" + newline + "const isRecord");
    }
    if (path.endsWith("/lib/mapPrintRender.ts")) {
      return source.replace(/  assertPrintableSnapshot\(snapshot\);\r?\n  const page/,
        '  assertPrintableSnapshot(snapshot);\n  if (layout.signature.startsWith("arqueo-a2-")) return buildArqueoA2(input);\n  const page') +
        arqueoA2Renderer;
    }
    if (path.endsWith("/components/MapPrintPreview.tsx")) {
      return source
        .replace('id="map-print-paper"', 'id="map-print-paper" disabled={layout.signature.startsWith("arqueo-a2-")}')
        .replace('id="map-print-orientation"', 'id="map-print-orientation" disabled={layout.signature.startsWith("arqueo-a2-")}');
    }
    if (path.endsWith("/components/ProjectGeoWorkspace.tsx")) {
      return 'import { Link, useSearch } from "wouter";\n' + source
        .replace('  const [printOpen, setPrintOpen]', `  const previewSearch = useSearch();
  const [toolsPanel,setToolsPanel] = useState<"Camadas"|"Análises"|"Resultados"|null>("Camadas");
  const requestedLayer = Number(new URLSearchParams(previewSearch).get("camada"));
  const [focusedLayer,setFocusedLayer] = useState(0);
  useEffect(() => {
    if (new URLSearchParams(previewSearch).get("painel") === "resultados") setToolsPanel("Resultados");
  },[previewSearch]);
  const [printOpen, setPrintOpen]`)
        .replace('className="grid min-h-[480px] gap-4 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden"', 'className={"grid min-h-[480px] gap-3 lg:h-full lg:min-h-0 lg:overflow-hidden " + (toolsPanel ? "preview-map-split" : "")}')
        .replace('<CardDescription>Desenhe, edite, selecione e gere resultados espaciais persistidos com proveniência.</CardDescription>', `<div className="flex flex-wrap gap-2" aria-label="Ferramentas do mapa">
            {(["Camadas","Análises","Resultados"] as const).map(panel =>
              <Button key={panel} type="button" size="sm" variant={toolsPanel === panel ? "default" : "outline"}
                aria-pressed={toolsPanel === panel} onClick={() => setToolsPanel(current => current === panel ? null : panel)}>{panel}</Button>)}
          </div>`)
        .replace(/<aside className="min-h-0[\s\S]*?<\/aside>/, panel => panel.replace(
          /<Card>([\s\S]*?<CardTitle[^>]*>)([\s\S]*?)<\/CardTitle>([\s\S]*?)<\/Card>/g,
          (_, opening, title, body) => {
            const text = title.replace(/<[^>]*>/g, "").trim();
            const section = text === "Operação espacial" ? "Análises" : "Camadas";
            return `<details open hidden={toolsPanel !== "${section}"} className="rounded-xl border bg-card text-card-foreground shadow-sm">
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">${text}</summary>
              <Card className="border-0 shadow-none">${opening}${title}</CardTitle>${body}</Card>
            </details>`;
          }
        ).replace(/<(RasterRealPixelExport|RasterIngestionPanel)\b[^>]*\/>/g, (component, name) => `
          <details open hidden={toolsPanel !== "${name === "RasterIngestionPanel" ? "Camadas" : "Análises"}"} className="rounded-xl border bg-card text-card-foreground shadow-sm">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">${name === "RasterIngestionPanel" ? "Importar GeoTIFF / COG" : "Exportar recorte raster"}</summary>
            ${component}
          </details>`))
        .replace('<aside className="min-h-0 space-y-4 overflow-y-auto pr-1 lg:pb-2">', `<aside hidden={!toolsPanel}
          className="min-h-0 space-y-3 overflow-y-auto lg:pb-2">
          {toolsPanel === "Resultados" && <section className="rounded-xl border bg-background p-3">
            <h2 className="mb-2 font-semibold">Resultados do projeto</h2>
            {projectVectorLayers.filter(layer => /^(Sítios IPHAN|Empreendimentos IPHAN|Buffer|Malha|ADA|AID|AII)/i.test(layer.name)).map(layer =>
              <div key={layer.id} className="space-y-1 border-t py-2">
                <p className="break-words text-sm font-medium">{layer.name.replace(/\\.geojson$/i,"")}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Link className="underline" href={"/projects/"+projectId+"?tab=map&camada="+layer.id}>Ver no mapa</Link>
                  {projectId===11 && <Link className="underline" href={"/projects/"+projectId+"?tab=products&modelo=resultado-"+layer.id+"&camada="+layer.id}>Abrir no Estúdio</Link>}
                  <a className="underline" href={"/previa/vetores/"+projectId+"/"+layer.id+"/geojson"} download>Baixar dados</a>
                </div>
              </div>)}
          </section>}`)
        .replace('projectVectorLayers.filter((layer) => layer.isVisible).map', 'projectVectorLayers.filter((layer) => layer.isVisible || layer.id === focusedLayer).map')
        .replace('layer.isVisible && visibleRasterIds.includes(layer.id)).map', '((layer.isVisible && visibleRasterIds.includes(layer.id)) || layer.id === focusedLayer)).map')
        .replace("await invalidate();\n      toast.success(\u0060\u0024{result.name}:", "await invalidate();\n      setToolsPanel(\"Resultados\");\n      toast.success(\u0060\u0024{result.name}:")
        .replace('Operação espacial</CardTitle>', `Operação espacial</CardTitle>
            <div className="mt-2 grid gap-2">
              <p className="text-xs text-muted-foreground">Peça à Atena para gerar áreas de influência a partir do eixo. Para desenhar à mão, use ponto, linha ou polígono na barra do mapa.</p>
              <div className="flex flex-wrap gap-1">
                {["ADA","AID","AII"].map(kind => <Button key={kind} type="button" size="sm" variant="outline" disabled={!canEdit}
                  onClick={() => window.dispatchEvent(new CustomEvent("studio-open-atena",{detail:"Criar "+kind+" a partir do Eixo"}))}>{kind}</Button>)}
                <Button type="button" size="sm" variant="outline" onClick={() => window.dispatchEvent(new Event("studio-open-atena"))}>Desenhar com a Atena</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setOperation("grid")}>Criar malha de pontos</Button>
              </div>
            </div>`)
        .replace('const [gridCode, setGridCode]', 'const [gridPattern, setGridPattern] = useState("quadrada");\n  const [gridCode, setGridCode]')
        .replace('spacingMeters: Number(gridSpacing),', 'spacingMeters: Number(gridSpacing), pattern: gridPattern,')
        .replace('grid: "Malha arqueológica"', 'grid: "Malha de pontos"')
        .replace('{operation === "grid" && <>', `{operation === "grid" && <><p className="text-xs text-muted-foreground">Marque uma área em “Usar na análise”. Os pontos serão recortados pelo polígono selecionado.</p>
          <label className="grid gap-1 text-sm">Formato da malha<select className="rounded-md border bg-background p-2" value={gridPattern} onChange={event => setGridPattern(event.target.value)}>
            <option value="quadrada">Quadrada</option><option value="triangular">Triangular (linhas alternadas)</option>
          </select></label>`)
        .replace('<InvalidateMapOnResize />', '<InvalidateMapOnResize /><PreviewIbgeLayers projectBounds={municipalProjectBounds} projectId={projectId} />')
        .replace("  const selectedVectorFeatures = useMemo", `  const municipalProjectBounds = useMemo(() => {
    const bounds = L.latLngBounds([]);
    for (const layer of projectVectorLayers) bounds.extend(L.geoJSON(layer.layerData).getBounds());
    for (const geometry of geometries) bounds.extend(L.geoJSON(toFeature(geometry)).getBounds());
    for (const layer of rasterLayers) if (layer.bounds) bounds.extend([[layer.bounds.south, layer.bounds.west], [layer.bounds.north, layer.bounds.east]]);
    return bounds.isValid() ? bounds.pad(.15).toBBoxString() : "";
  }, [projectVectorLayers, rasterLayers, geometries]);
  const selectedVectorFeatures = useMemo`)
        .concat('\nimport PreviewIbgeLayers, { archaeologicalFeaturePopup } from "./PreviewIbgeLayers.tsx";')
        .replace('<CardContent className="space-y-3">{geometriesLoading', `<CardContent className="space-y-3">{canEdit && projectVectorLayers.length > 0 && <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">Editar simbologia</summary>
          {projectVectorLayers.map(layer => <form key={layer.id} className="mt-3 grid gap-2 border-t pt-2 text-sm" onSubmit={async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const fields = new FormData(form);
            const status = form.querySelector("output")!;
            try {
              const response = await fetch("/api/trpc/layers.previewStyle", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ json: { projectId, id: layer.id, color: fields.get("color"),
                  weight: Number(fields.get("weight")), fillOpacity: Number(fields.get("opacity") ?? 18) / 100 } })
              });
              if (!response.ok || !(await response.json()).result?.data?.json?.success) throw new Error();
              await rawStyleUtils.gisAnalysis.list.invalidate({ projectId });
              status.textContent = "Salvo.";
            } catch { status.textContent = "Não foi possível salvar."; }
          }}>
            <strong>{layer.name}</strong>
            <label className="flex justify-between">Cor <input name="color" type="color" defaultValue={layer.defaultStyle?.color || "#2563eb"} /></label>
            <label className="flex justify-between">Espessura <input className="w-16 rounded border px-1" name="weight" type="number" min="1" max="8" required defaultValue={layer.defaultStyle?.weight ?? 2} /></label>
            {layer.layerData.features.some(f => /Polygon$/.test(f.geometry?.type ?? "")) &&
              <label className="flex justify-between">Preenchimento (%) <input className="w-16 rounded border px-1" name="opacity" type="number" min="0" max="100" required defaultValue={Math.round((layer.defaultStyle?.fillOpacity ?? .18) * 100)} /></label>}
            <Button type="submit" size="sm" variant="outline">Salvar estilo</Button>
            <output aria-live="polite" />
          </form>)}
        </details>}{geometriesLoading`)
        .replace("  const mapRef = useRef", "  const rawStyleUtils = trpc.useUtils();\n  const mapRef = useRef")
.replace('key={`file-vector-${layer.id}`}', `key={\`file-vector-\${layer.id}\`}
                pointToLayer={(feature, point) => feature.properties?.id_sicg
                  ? L.circleMarker(point,{radius:5,color:layer.defaultStyle?.color ?? "#2563eb",weight:2,fillOpacity:.85,
                      pane:thematicPaneName("vector-"+layer.id)})
                  : L.marker(point)}`)
        .replace('onEachFeature={(feature, leafletLayer) => leafletLayer.bindPopup(', 'onEachFeature={(feature, leafletLayer) => leafletLayer.bindPopup(archaeologicalFeaturePopup(feature.properties,layer.name) ?? ')
        .replace('import { FeatureGroup, GeoJSON,', 'import { Tooltip, FeatureGroup, GeoJSON,')
        .replace('<FeatureGroup ref={setEditableLayers}>', `{projectVectorLayers.filter(layer => layer.isVisible).flatMap(layer =>
              layer.layerData.features.flatMap(feature => {
                const props = feature.properties;
                const anchor = props?.rotulo_ibge;
                if (!Array.isArray(anchor) || !props?.nome || props.fonte !== "IBGE 2024") return [];
                return [<Marker key={props.codigo_ibge} position={[anchor[1], anchor[0]]} interactive={false}
                  icon={L.divIcon({ className: "municipio-anchor", iconSize: [0,0] })}>
                  <Tooltip permanent direction="center" className="municipio-ibge-label">{props.nome}</Tooltip>
                </Marker>];
              })
            )}
            <FeatureGroup ref={setEditableLayers}>`)
        .replace("  const [printOpen, setPrintOpen]", `  const [showA2, setShowA2] = useState(() => new URLSearchParams(window.location.search).get("folha") === "a2");
  const [printOpen, setPrintOpen]`)
        .replace("  const selectedVectorFeatures = useMemo", `  const printLayerIds = projectVectorLayers.filter(layer => layer.isVisible).map(layer => layer.id).join(",");
  const selectedVectorFeatures = useMemo`)
        .replace("onClick={() => setPrintOpen(true)}", 'onClick={() => projectId === 11 ? setShowA2(value => !value) : setPrintOpen(true)}')
        .replace("/>Imprimir mapa</Button>", '/>{projectId === 11 ? (showA2 ? "Construir mapa" : "Prévia A2") : "Imprimir mapa"}</Button>')
        .replace('<CardContent className="flex min-h-0 flex-1 p-0">', `{projectId === 11 && showA2 && (
          <section className="flex min-h-0 flex-1 flex-col overflow-auto bg-slate-100 p-3 sm:p-5" aria-label="Folha A2 de impressão">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">A2 horizontal · 594 × 420 mm</span>
              {printLayerIds && <Button asChild size="sm"><a href={"/previa/prancha/11.pdf?camadas=" + printLayerIds} download>Baixar PDF</a></Button>}
            </div>
            {printLayerIds ? <img className="m-auto block h-auto max-w-full border bg-white shadow-sm" src={"/previa/prancha/11.svg?camadas=" + printLayerIds + "&estilo=" + encodeURIComponent(JSON.stringify(projectVectorLayers.map(layer => layer.defaultStyle)))} alt="Folha A2 de localização da LT Angicos–Jaguaruana II com mapas de situação e legenda" /> :
              <p className="m-auto text-sm">{layersLoading ? "Carregando camadas…" : "Ative uma camada para montar a folha."}</p>}
          </section>
        )}
        <CardContent className={projectId === 11 && showA2 ? "hidden" : "flex min-h-0 flex-1 p-0"}>`)
        .replace("  const selectedVectorFeatures = useMemo", `  const fittedLayer = useRef<number | null>(null);
  useEffect(() => {
    if (!requestedLayer) return;
    const map=mapRef.current;
    const layer=projectVectorLayers.find(item => item.id === requestedLayer);
    const raster=rasterLayers.find(item => item.id === requestedLayer);
    if (!map || new URLSearchParams(previewSearch).get("tab") !== "map" || fittedLayer.current === requestedLayer || (!layer && !raster?.bounds)) return;
    const bounds=layer ? L.geoJSON(layer.layerData).getBounds() : L.latLngBounds([[raster!.bounds!.south,raster!.bounds!.west],[raster!.bounds!.north,raster!.bounds!.east]]);
    if (!bounds.isValid()) return;
    fittedLayer.current=requestedLayer;
    setFocusedLayer(requestedLayer);
    const frame=requestAnimationFrame(() => {map.invalidateSize();map.fitBounds(bounds,{padding:[30,30],maxZoom:16});});
    return () => cancelAnimationFrame(frame);
  },[previewSearch,requestedLayer,projectVectorLayers,rasterLayers]);
  const fittedVectorProject = useRef<number | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || new URLSearchParams(previewSearch).get("tab") !== "map" || requestedLayer || fittedLayer.current || (projectId === 11 && showA2) || !projectVectorLayers.length || fittedVectorProject.current === projectId) return;
    const bounds = L.latLngBounds([]);
    for (const layer of projectVectorLayers) bounds.extend(L.geoJSON(layer.layerData).getBounds());
    if (!bounds.isValid()) return;
    map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 });
    fittedVectorProject.current = projectId;
  }, [projectId, projectVectorLayers, showA2, previewSearch, requestedLayer]);
  const selectedVectorFeatures = useMemo`);
    }
    if (path.endsWith("/pages/TechnicalMaps.tsx")) {
      return source.replace("</h1>", `</h1>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <a className="underline" href="/previa/raster/modelos-a2/localizacao-raipa-11.pdf" target="_blank" rel="noreferrer">A2 · Localização RAIPA 11</a>
          <a className="underline" href="/previa/raster/modelos-a2/detalhe-canteiro-chinelo-raipa-12.pdf" target="_blank" rel="noreferrer">A2 · Canteiro Chinelo RAIPA 12</a>
        </div>`);
    }
    if (path.endsWith("/components/Header.tsx")) {
      return 'import { useState as usePreviewNavState } from "react";\n' +
        source
          .replace(/<Link href="\/(?:technical-maps|atlas|files|invitations|gis-uploads)">[\s\S]*?<\/Link>/g, "")

          // Codex: tools expand inside the sidebar, avoiding floating menus over
          // project forms. Native details supports keyboard, focus and collapse.
          .replace(/\{\/\* Menu Ferramentas \*\/\}\s*<DropdownMenu>[\s\S]*?<\/DropdownMenu>/, () => `{/* Menu Ferramentas */}
            <details className="preview-tools-group rounded-lg text-slate-700">
              <summary data-tour="tools-menu" className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium hover:bg-orange-50 [&::-webkit-details-marker]:hidden">
                <Layers className="h-4 w-4 shrink-0"/>Ferramentas<ChevronDown className="ml-auto h-3 w-3"/>
              </summary>
              <div className="ml-5 mt-1 grid gap-1 border-l border-orange-200 pl-2 pb-2">
                <Link href="/atena"><a className="flex items-start gap-2 rounded-lg px-2 py-2.5 text-sm hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600" aria-current={isActive("/atena") ? "page" : undefined}><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-600"/><span className="min-w-0"><strong className="block text-xs font-semibold">Atena</strong><span className="mt-0.5 block text-xs text-slate-500">Assistente do Geoportal</span></span></a></Link>
                <Link href="/base-layers"><a className="flex items-start gap-2 rounded-lg px-2 py-2.5 text-sm hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600" aria-current={isActive("/base-layers") ? "page" : undefined}><Database className="mt-0.5 h-4 w-4 shrink-0 text-orange-600"/><span className="min-w-0"><strong className="block text-xs font-semibold">Gestão e Conexões</strong><span className="mt-0.5 block text-xs text-slate-500">Fontes de dados e camadas</span></span></a></Link>
              </div>
            </details>`)
          .replaceAll("Administração", "Configurações")
          .replace("Painel Administrativo", "Configurações do portal")
          .replace("<span>Camadas Base</span>", "<span>Gestão e Conexões</span>")
          .replace("Dados oficiais (FUNAI, INCRA, IPHAN)", "Cadastro de fontes e bases oficiais")
          .replace('<DropdownMenuContent align="end" className="w-64">', '<DropdownMenuContent side="right" sideOffset={10} align="start" collisionPadding={8} className="w-64 preview-sidebar-dropdown">')
          .replaceAll('<DropdownMenuContent align="start" className="w-56">', '<DropdownMenuContent side="right" sideOffset={10} align="start" collisionPadding={8} className="w-56 preview-sidebar-dropdown">')
          .replace(/  return \(\r?\n    <header/, '  const [previewNavOpen, setPreviewNavOpen] = usePreviewNavState(false);\n  return (\n    <>\n      <div className="preview-nav-rail"><a href="/" aria-label="Grupo Arqueo — Início"><img src="/grupo-arqueo-logo.webp" alt="Grupo Arqueo" /></a><button type="button" className="preview-nav-toggle" aria-label={previewNavOpen ? "Recolher menu lateral" : "Abrir menu lateral"} aria-expanded={previewNavOpen} aria-controls="preview-navigation" onClick={() => setPreviewNavOpen(open => !open)}><Layers aria-hidden="true" className="size-4" /></button></div>\n    <header id="preview-navigation" data-open={previewNavOpen} inert={!previewNavOpen}')
          .replace('</header>', '<div id="preview-home-panel" />\n    </header>\n    </>');
    }
    if (path.endsWith("/pages/Home.tsx")) {
      return 'import { createPortal as createHomePanelPortal } from "react-dom";\n' +
        source
          .replace(/\{\/\* Atividades Recentes[\s\S]*?(?=\n            <\/div>\r?\n          <\/aside>)/, "")
          .replace(/\{\/\* Ferramentas Rápidas[\s\S]*?(?=\{\/\* Painel: Meus Projetos)/, "")
          .replace('projects.slice(0, 4).map(project =>', `[...projects].sort((a,b) => {
                            const recent = previewRecentProjects(user?.id);
                            const rank = (id: number) => recent.indexOf(id) === -1 ? Infinity : recent.indexOf(id);
                            return rank(a.id) - rank(b.id);
                          }).slice(0, 4).map(project =>`)
          .replace(/const \[sidebarOpen, setSidebarOpen\] = useState\(\(\) => \{[\s\S]*?\n  \}\);/, 'const [sidebarOpen, setSidebarOpen] = useState(true);')
          .replace(/const \[sidebarCollapsed, setSidebarCollapsed\] = useState\(\(\) => \{[\s\S]*?\n  \}\);/, 'const [sidebarCollapsed, setSidebarCollapsed] = useState(false);\n  const [previewHomePanel, setPreviewHomePanel] = useState<HTMLElement | null>(null);\n  useEffect(() => setPreviewHomePanel(document.getElementById("preview-home-panel")), []);')
          .replace(/  useEffect\(\(\) => \{\r?\n    if \(!sidebarOpen\) return;[\s\S]*?\}, \[sidebarOpen\]\);/, '')
          .replace(/          (<aside\b[\s\S]*?^          <\/aside>)/m, '          {previewHomePanel && createHomePanelPortal($1, previewHomePanel)}')
          .replace("h-[calc(100dvh-64px)]", "preview-home-layout")
          .replace('<GlobeViewer projectId={contextualProjectId} />', `<GlobeViewer key={contextualProjectId ?? "global"} projectId={contextualProjectId} />
            {contextualProjectId && new URLSearchParams(search).has("voltar") && (
              <a className="absolute bottom-10 left-4 z-[600] rounded-md border bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow" href={"/projects/" + contextualProjectId + "?tab=" + (["members", "files", "history", "map"].find(tab => tab === new URLSearchParams(search).get("voltar")) ?? "map")}>
                ← Voltar ao projeto
              </a>
            )}`)
          .concat(`\nfunction previewRecentProjects(userId?: number): number[] {
  try { return JSON.parse(localStorage.getItem("preview-recent-projects:" + userId) || "[]"); }
  catch { return []; }
}`);
    }
    if (path.endsWith("/pages/Invitations.tsx")) {
      return source.replace('  const [isCreateDialogOpen', `  const fromProject = new URLSearchParams(window.location.search).get("fromProject");
  const [isCreateDialogOpen`)
        .replace('<h1 className="text-4xl', `{fromProject && /^\\d+$/.test(fromProject) && <div className="mb-3 text-sm">
          <a className="underline" href={"/projects/" + fromProject + "?tab=members"}>← Voltar a Membros</a>
          <p>O convite cria acesso ao portal. Depois do aceite, use Adicionar Membro para vincular o usuário ao projeto.</p>
        </div>}<h1 className="text-4xl`);
    }
    if (!path.endsWith("/components/GlobeViewer.tsx")) return;
    const badge = /(\{\/\* Info Badge \*\/\}\r?\n)      (<div[^\n]+>[\s\S]*?^      <\/div>)/m;
    if (!badge.test(source)) return;
    return source.replace(badge, "")
      .concat('\nimport PreviewIbgeLayers, { archaeologicalFeaturePopup } from "./PreviewIbgeLayers.tsx";')
      .replace('new Set([...selection.data, ...(projectId ? [projectId] : [])])', 'new Set(selection.data)')
      .replace('  const [selectionError, setSelectionError]', `  useEffect(() => {
    const updateFromAtena = (event: Event) => {
      if (event instanceof CustomEvent && Array.isArray(event.detail) && event.detail.every(Number.isSafeInteger)) {
        setSelectedIds(event.detail);
        setSelectionError(undefined);
      }
    };
    window.addEventListener("preview-project-selection", updateFromAtena);
    return () => window.removeEventListener("preview-project-selection", updateFromAtena);
  }, []);
  const [selectionError, setSelectionError]`)
      .replace('  const selectionMutation = trpc.projectSelection.set.useMutation();', `  const selectionMutation = trpc.projectSelection.set.useMutation();
  const [clearRevision, setClearRevision] = useState(0);
  const [clearingMap, setClearingMap] = useState(false);
  const [clearMessage, setClearMessage] = useState("");
  async function clearMainMap() {
    setClearingMap(true);
    setClearMessage("");
    try {
      const response = await fetch("/api/trpc/previewMap.clear", {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({json:{}}),
      });
      const payload = await response.json();
      if (!response.ok || !payload.result?.data?.json?.success) throw Error();
      setSelectedIds([]);
      setSelectionError(undefined);
      utils.projectSelection.get.setData(undefined, []);
      void utils.projectSelection.get.invalidate();
      // Reset temporary overlays, queries and open popups with the map providers.
      setClearRevision(value => value + 1);
      window.dispatchEvent(new Event("preview-connections-changed"));
      setClearMessage("Mapa limpo.");
    } catch {
      setClearMessage("Não foi possível limpar o mapa. Tente novamente.");
    } finally {
      setClearingMap(false);
    }
  }`)
      .replace('<InstitutionalLayersProvider viewMode={viewMode}>', '<InstitutionalLayersProvider key={clearRevision} viewMode={viewMode}>')
      .replace('      <GlobalMapPanels', `      {!requestedProjectId && <div className="absolute left-4 top-4 z-[1001]">
        <button type="button" className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow hover:bg-slate-100 disabled:opacity-60"
          disabled={clearingMap || selectionMutation.isPending} onClick={() => void clearMainMap()}>
          {clearingMap ? "Limpando…" : "Limpar mapa"}
        </button>
        {clearMessage && <p role="status" className="mt-1 w-fit rounded bg-white/95 px-2 py-1 text-xs text-slate-900">{clearMessage}</p>}
      </div>}
      <GlobalMapPanels`)
      .replace('useState<"2d" | "3d">("3d")', 'useState<"2d" | "3d">("2d")')
      .concat(`\nfunction PreviewProjectExtent({ projectId }: { projectId: number }) {
  const map = useMapEvents({});
  const { data: layers } = trpc.layers.list.useQuery({ projectId }, { retry: false });
  const fitted = useRef(false);
  useEffect(() => {
    if (!layers?.length || fitted.current) return;
    const bounds = L.latLngBounds([]);
    for (const layer of layers) {
      if (layer.effectiveVisible && layer.layerType === "vector" && isWorkspaceFeatureCollection(layer.layerData)) {
        bounds.extend(L.geoJSON(layer.layerData as import("geojson").FeatureCollection).getBounds());
      }
    }
    if (!bounds.isValid()) return;
    fitted.current = true;
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [layers, map]);
  return null;
}

`)
      .concat(`
function PreviewDevelopmentExtent({data}:{data:import("geojson").FeatureCollection}) {
  const map = useMapEvents({});
  useEffect(() => {
    const bounds = L.geoJSON(data).getBounds();
    if (bounds.isValid()) map.fitBounds(bounds,{padding:[28,28],maxZoom:15});
  },[map,data]);
  return null;
}

function PreviewDevelopmentsMap({projectId,layerId,basemapUrl}:{projectId:number;layerId:number;basemapUrl:string}) {
  const query = trpc.layers.list.useQuery({projectId},{retry:false});
  const layer = query.data?.find(item => item.id === layerId && item.name === "Empreendimentos IPHAN · AII.geojson");
  const data = isWorkspaceFeatureCollection(layer?.layerData) ? layer.layerData as import("geojson").FeatureCollection : undefined;
  return <div className="relative flex h-full min-h-[420px] w-full flex-col">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-background px-4 py-2 text-sm">
      <span role="status">{data ? data.features.length+" empreendimentos IPHAN na AII" :
        query.isLoading ? "Carregando empreendimentos…" : "Camada de empreendimentos indisponível."}</span>
      <a href={"/?projectId="+projectId} className="underline">Voltar à vista geral</a>
    </div>
    <MapContainer center={[-5.3,-37.2]} zoom={8} className="min-h-[380px] flex-1" aria-label="Empreendimentos IPHAN na AII">
      <TileLayer url={basemapUrl}/>
      {data && <>
        <PreviewDevelopmentExtent data={data}/>
        <GeoJSON data={data} style={{color:"#7c3aed",weight:2,fillOpacity:.3}}
          pointToLayer={(_,point) => L.circleMarker(point,{radius:5,color:"#7c3aed",fillOpacity:.8})}
          onEachFeature={(feature,item) => {
            const props=feature.properties;
            const popup=document.createElement("div");
            const title=document.createElement("strong");
            title.textContent=String(props?.projeto || "Empreendimento sem nome publicado");
            const procedure=document.createElement("div");
            procedure.textContent="Processo IPHAN: "+String(props?.processo || "Não informado");
            popup.append(title,procedure);
            item.bindPopup(popup);
          }}/>
      </>}
    </MapContainer>
  </div>;
}
`)
      .replace(/  return \(\r?\n    <InstitutionalLayersProvider viewMode=\{viewMode\}>/, match => `  const developmentLayerId = Number(new URLSearchParams(window.location.search).get("empreendimentosAii"));
  if (projectId && Number.isSafeInteger(developmentLayerId) && developmentLayerId > 0) {
    return <PreviewDevelopmentsMap projectId={projectId} layerId={developmentLayerId}
      basemapUrl={activeBasemap.url ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png"}/>;
  }
` + match)
      .replace('onEachFeature={(feature, leafletLayer) => {', `onEachFeature={(feature, leafletLayer) => {
              const site = archaeologicalFeaturePopup(feature.properties,layer.name);
              if (site) { leafletLayer.bindPopup(site,{maxHeight:320}); return; }`)
      .replace('<BaseLayerMapOverlays />', '{projectId && <PreviewProjectExtent key={projectId} projectId={projectId} />}\n          <BaseLayerMapOverlays /><PreviewIbgeLayers projectId={projectId} /><PreviewScreenScale />')
      .replace("onNavigate={(lat, lng) =>", "onNavigate={(lat, lng, zoom = 14) =>")
      .replace("setMapZoom(14);\n            }}", "setMapZoom(zoom);\n            }}")
      .concat(`\nfunction PreviewScreenScale() {
  const [scale, setScale] = useState(0);
  const update = () => {
    const { x, y } = map.getSize().divideBy(2);
    const metres = map.distance(map.containerPointToLatLng([x-50,y]), map.containerPointToLatLng([x+50,y]));
    // A nominal CSS inch is 96 pixels. This is an on-screen estimate, separate
    // from the physical A2 scale calculated from the PDF frame in millimetres.
    setScale(Math.round(metres / (100 * 0.0254 / 96)));
  };
  const map = useMapEvents({ moveend: update, resize: update });
  useEffect(() => { update(); }, [map]);
  return scale > 0 ? <div className="pointer-events-none absolute rounded bg-white px-2 py-1 text-xs font-semibold text-slate-900 shadow"
    style={{ left: 12, bottom: 16, zIndex: 850 }} title="Escala aproximada no centro do mapa, com referência de 96 pixels por polegada">
    Escala aprox. 1:{scale.toLocaleString("pt-BR")}
  </div> : null;
}`);
  },
  transformIndexHtml() {
    return [{
      tag: "style",
      injectTo: "head",
      children: `
        .leaflet-tooltip.municipio-ibge-label {
          background: transparent; border: 0; box-shadow: none; padding: 0;
          color: #153624; font-weight: 700; font-size: 12px;
          text-shadow: 0 0 2px white, 0 0 3px white, 0 0 4px white, 1px 1px white, -1px -1px white;
        }
        #preview-navigation {
          position: fixed;
          inset: 0 auto 0 0;
          width: min(13rem, 88vw);
          overflow-y: auto;
          z-index: 1040;
        }
        #preview-navigation[data-open="false"] { display: none; }
        #preview-navigation > div:first-child {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          justify-content: flex-start;
          gap: 1rem;
          padding: 4.25rem .75rem 1rem;
          height: auto;
        }
        #preview-navigation > div > nav {
          display: flex;
          flex-direction: column;
          align-items: stretch;
        }
        #preview-navigation > div > nav button { width: 100%; }
        #preview-navigation > div > nav > a > a { display: block; }
        #preview-navigation > div > a img { display: none; }
        #preview-home-panel:not(:empty) { border-top: 1px solid var(--border); }
        #preview-navigation > div > div:last-child { flex-wrap: wrap; gap: .5rem; }
        #preview-navigation [data-tour="search"] { width: 100%; }
        #preview-navigation [data-tour="search"] input { width: 100%; }
        #preview-navigation > div > div:last-child > button[aria-haspopup="dialog"] { display: none; }
        .preview-nav-rail {
          position: fixed;
          inset: 0 auto 0 0;
          z-index: 1050;
          width: 3.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: .6rem;
          padding: .6rem .4rem;
          background: var(--background);
          border-right: 1px solid var(--border);
        }
        .preview-nav-rail img { width: 2.6rem; height: 2.6rem; object-fit: contain; }
        .preview-nav-rail:has(button[aria-expanded="true"]) {
          inset: .5rem auto auto .6rem;
          width: min(11.8rem, 81vw);
          flex-direction: row;
          justify-content: space-between;
          padding: 0;
          border: 0;
        }
        .preview-nav-toggle {
          display: grid;
          place-items: center;
          width: 2.25rem;
          height: 2.25rem;
          border-radius: .5rem;
          background: var(--background);
          color: var(--foreground);
          box-shadow: 0 2px 8px #0003;
        }
        #home-sidebar-toggle,
        button[aria-label="Fechar navegação do portal"] { display: none; }
        #preview-home-panel #home-navigation-sidebar {
          position: static;
          width: auto;
          max-width: none;
          border: 0;
          box-shadow: none;
          overflow: visible;
        }
        #preview-home-panel #home-navigation-sidebar > div > div:first-child { display: none; }
        .preview-sidebar-dropdown { z-index: 1100 !important; }
        [data-tour="globe-viewer"] { left: 0 !important; }
        .preview-home-layout { height: 100dvh; }
        #root { padding-left: 3.5rem; }
        @media (min-width: 768px) {
          body:has(#preview-navigation[data-open="true"]) #root { padding-left: 13rem; }
        }
        [aria-label="Seletores do mapa"] {
          left: auto;
          right: .75rem;
          top: 3.75rem;
          width: auto !important;
          flex-direction: column;
          gap: .5rem;
          padding: 0;
          border: 0;
          background: none;
          box-shadow: none;
          backdrop-filter: none;
        }
        #map-panel-trigger-projects, #map-panel-trigger-basemap, #map-panel-trigger-layers {
          width: 2.25rem;
          height: 2.25rem;
          min-height: 0;
          flex: none;
          padding: 0;
          border-radius: .5rem;
          box-shadow: 0 10px 15px -3px #0002;
        }
        #map-panel-trigger-projects[aria-expanded="false"],
        #map-panel-trigger-basemap[aria-expanded="false"],
        #map-panel-trigger-layers[aria-expanded="false"] {
          background: rgb(255 255 255 / .9);
          color: #171717;
        }
        #map-panel-trigger-projects[aria-expanded="false"]:hover,
        #map-panel-trigger-basemap[aria-expanded="false"]:hover,
        #map-panel-trigger-layers[aria-expanded="false"]:hover { background: white; }
        #map-panel-trigger-projects > span, #map-panel-trigger-basemap > span, #map-panel-trigger-layers > span,
        #map-panel-trigger-basemap > svg:last-child { display: none; }
        #map-panel-trigger-projects > svg, #map-panel-trigger-basemap > svg:first-child, #map-panel-trigger-layers > svg {
          display: block;
          width: 1.25rem;
          height: 1.25rem;
        }
        .preview-ibge-control {
          position: absolute;
          top: .75rem;
          right: .75rem;
          z-index: 850;
          color: #171717;
        }
        .preview-home-layout .preview-ibge-control { top: 9.25rem; }
        .preview-home-layout:has(.preview-ibge-control) #map-panel-trigger-layers { display: none; }
        .preview-ibge-control > summary {
          display: grid;
          place-items: center;
          width: 2.25rem;
          height: 2.25rem;
          border-radius: .5rem;
          background: rgb(255 255 255 / .9);
          box-shadow: 0 10px 15px -3px #0002;
          cursor: pointer;
          list-style: none;
        }
        .preview-ibge-control > summary::-webkit-details-marker { display: none; }
        .preview-ibge-control > summary:hover { background: white; }
        .preview-ibge-control[open] > summary { background: #ea580c; color: white; }
        .preview-ibge-panel {
          position: absolute;
          top: 0;
          right: calc(100% + .5rem);
          width: min(20rem, calc(100vw - 8rem));
          max-height: min(55vh, 24rem);
          overflow: auto;
        }
        div:has(> button[title="Aproximar"]):has(> button[title="Afastar"]) { top: 9.25rem; }
        .preview-home-layout:has(.preview-ibge-control) div:has(> button[title="Aproximar"]):has(> button[title="Afastar"]) { top: 12rem; }
        #global-map-panel-drawer { left: auto; right: 3.5rem; top: 3.75rem; }
      `,
    }];
  },
  configureServer(server: { middlewares: { use: (path: string, handler: any) => void } }) {
    server.middlewares.use("/previa/uso-solo/worldcover.png", (req: any, res: any) => {
      if (req.method !== "GET") { res.statusCode = 405; res.end(); return; }
      try {
        const image = readFileSync(new URL("./previa-raster/uso-solo/worldcover.png", import.meta.url));
        res.setHeader("Content-Type", "image/png");
        res.end(image);
      } catch {
        res.statusCode = 404;
        res.end();
      }
    });
    server.middlewares.use("/previa/relevo", (req: any, res: any) => {
      const name = new URL(req.url, "http://127.0.0.1").pathname.slice(1);
      if (req.method !== "GET" || !/^(?:sombreado\.png|elevacao\.png|declividade\.png|curvas\.png)$/.test(name)) {
        res.statusCode = 404;
        res.end();
        return;
      }
      try {
        const data = readFileSync(new URL("./previa-raster/relevo/" + name, import.meta.url));
        res.setHeader("Content-Type", "image/png");
        res.end(data);
      } catch {
        res.statusCode = 404;
        res.end();
      }
    });
    server.middlewares.use("/previa/condephaat", async (req: any, res: any) => {
      if (req.method !== "GET") { res.statusCode = 405; res.end(); return; }
      // Fixed public GeoJSON from the São Paulo municipal catalog, sourced from IDE-SP.
      const source = "https://dadosabertos.urbis.prefeitura.sp.gov.br/dataset/5387954f-357b-4c73-9270-8b80f303bd72/resource/705ab95e-8233-42b4-ba2c-4d2f9ab1b4c6/download/idesp_imoveis_estadual.geojson";
      try {
        const response = await fetch(source, { signal: AbortSignal.timeout(12000), redirect: "error" });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (data.type !== "FeatureCollection" || !Array.isArray(data.features) ||
            data.crs?.properties?.name !== "urn:ogc:def:crs:EPSG::4674") throw Error();
        res.setHeader("Content-Type", "application/geo+json; charset=utf-8");
        res.setHeader("Cache-Control", "private, max-age=300");
        res.end(JSON.stringify(data));
      } catch {
        res.statusCode = 502;
        res.end();
      }
    });
    server.middlewares.use("/previa/catalogo-wms", async (req: any, res: any) => {
      const endpoints: Record<string, string> = {
        "-1": "https://geoserver.iphan.gov.br/geoserver/wms",
        "-3": "https://cmr.funai.gov.br/geoserver/ows",
      };
      const id = new URL(req.url, "http://127.0.0.1").searchParams.get("id") ?? "";
      // Only fixed institutional endpoints use the preview server. Custom URLs stay in the browser.
      if (req.method !== "GET" || !Object.hasOwn(endpoints, id)) { res.statusCode = 404; res.end(); return; }
      try {
        const response = await fetch(endpoints[id] + "?service=WMS&request=GetCapabilities&version=1.1.1",
          { signal: AbortSignal.timeout(10000), redirect: "error" });
        if (!response.ok || !response.body) throw Error();
        const reader = response.body.getReader();
        const chunks: Uint8Array[] = [];
        let size = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 4_000_000) { await reader.cancel(); throw Error(); }
          chunks.push(value);
        }
        res.setHeader("Content-Type", "application/xml; charset=utf-8");
        res.setHeader("Cache-Control", "private, max-age=300");
        res.end(Buffer.concat(chunks));
      } catch {
        res.statusCode = 502;
        res.end();
      }
    });
    server.middlewares.use("/previa/busca", (req: any, res: any) => {
      const url = new URL(req.url, "http://127.0.0.1");
      const query = normalizeSearch((url.searchParams.get("q") ?? "").slice(0, 120));
      if (req.method !== "GET" || query.length < 2) { res.statusCode = 400; res.end(); return; }
      try {
        places ??= indexPlaces();
        const words = query.split(" ");
        const projects = Array.from(projectSearchEntries(), item => ({
          item, title: normalizeSearch(item.title), qualified: normalizeSearch(item.detail),
          words: normalizeSearch(item.title + " " + item.detail).split(" "),
        }));
        const results = [...projects, ...places]
          .filter(entry => words.every(word => entry.words.some(candidate => candidate.startsWith(word))))
          .sort((a, b) => Number(b.title === query || b.qualified === query) - Number(a.title === query || a.qualified === query) ||
            Number(b.title.startsWith(query)) - Number(a.title.startsWith(query)));
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify(results.slice(0, 12).map(entry => entry.item)));
      } catch {
        res.statusCode = 500;
        res.end();
      }
    });
    server.middlewares.use("/previa/ibge", (req: any, res: any) => {
      const url = new URL(req.url, "http://127.0.0.1");
      const bbox = url.searchParams.get("bbox");
      if (req.method !== "GET" || !bbox) { res.statusCode = 400; res.end(); return; }
      try {
        const data = readIbgeLayer(url.pathname.slice(1), bbox, url.searchParams.get("projeto"));
        if (!data) { res.statusCode = 404; res.end(); return; }
        res.setHeader("Content-Type", "application/geo+json; charset=utf-8");
        res.end(JSON.stringify(data));
      } catch {
        res.statusCode = 500;
        res.end("Base do IBGE indisponível.");
      }
    });
    server.middlewares.use("/previa/vetores", async (req: any, res: any) => {
      const path = new URL(req.url, "http://127.0.0.1").pathname;
      const match = /^\/(\d+)\/(\d+)\/(shp|kml|gpx|geojson)$/.exec(path);
      if (req.method !== "GET" || !match) { res.statusCode = 404; res.end(); return; }
      try {
        const item = await downloadVector(Number(match[1]), Number(match[2]), match[3]);
        if (!item) { res.statusCode = 422; res.end("Formato indisponível para esta camada."); return; }
        res.setHeader("Content-Type", item.type);
        res.setHeader("Content-Disposition", "attachment; filename*=UTF-8''" + encodeURIComponent(item.name));
        res.end(item.body);
      } catch (error) {
        console.error(error);
        res.statusCode = 500;
        res.end("Não foi possível converter esta camada.");
      }
    });
    server.middlewares.use("/previa/raster", async (req: any, res: any) => {
      try {
        const item = await rasterArtifact(new URL(req.url, "http://127.0.0.1").pathname);
        if (!item) { res.statusCode = 404; res.end(); return; }
        res.setHeader("Content-Type", item.type);
        res.setHeader("Content-Disposition", (item.type === "image/tiff" ? "attachment" : "inline") + '; filename="' + item.name + '"');
        res.end(item.body);
      } catch {
        res.statusCode = 500;
        res.end("Erro ao abrir artefato raster local.");
      }
    });
    server.middlewares.use("/previa/download", (req: any, res: any) => {
      const item = download(new URL(req.url, "http://127.0.0.1").pathname);
      if (!item) { res.statusCode = 404; res.end(); return; }
      res.setHeader("Content-Type", item.type);
      res.setHeader("Content-Disposition", (item.type === "application/pdf" ? "inline" : "attachment") + "; filename*=UTF-8''" + encodeURIComponent(item.name));
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.end(item.body);
    });
    server.middlewares.use("/previa/prancha", async (req: any, res: any) => {
      const url = new URL(req.url, "http://127.0.0.1");
      if (req.method !== "GET" || !/^\/11\.(svg|pdf|json)$/.test(url.pathname)) { res.statusCode = 404; res.end(); return; }
      try {
        const pdf = url.pathname.endsWith(".pdf");
        const requested = url.searchParams.get("camadas");
        const ids = requested === null ? null : [...new Set(requested.split(",").filter(Boolean).map(Number))];
        const available = await workflow("gisAnalysis.list", { projectId: 11 });
        if (pdf && url.searchParams.get("relatorio") === "empreendimentos-aii") {
          const aii = available.find(layer => layer.name === "AII.geojson");
          const developments = available.find(layer => layer.name === "Empreendimentos IPHAN · AII.geojson");
          if (!aii || !developments) throw Error("A AII ou a camada dos empreendimentos não está disponível.");
          res.setHeader("Content-Type","application/pdf");
          res.setHeader("Content-Disposition",'inline; filename="lt-angicos-empreendimentos-aii-A3.pdf"');
          res.setHeader("Cache-Control","no-store");
          res.end(developmentsAiiPdf(aii,developments));
          return;
        }
        const layers = ids ? ids.flatMap(id => available.filter(layer => layer.id === id)) : available.filter(layer => layer.isVisible);
        const modelId = url.searchParams.get("modelo") ?? "";
        const required = studioLayerRequirements(modelId,layers);
        if (required) throw Error(required);
        if (!layers.length) { res.statusCode = 422; res.end("Ative ao menos uma camada do projeto."); return; }
        const atlas = url.searchParams.get("atlas");
        const [columns, rows, overlap, grid] = atlas?.split(",").map(Number) ?? [];
        const title = url.searchParams.get("titulo")?.slice(0,85);
        const layout = url.searchParams.get("layout");
        const scale = url.searchParams.get("escala");
        const model = url.searchParams.get("modelo");
        const requestedGrid = Number(url.searchParams.get("grade"));
        const view = url.searchParams.get("vista");
        const orientation = readOrientation(url.searchParams.get('orientacao'));
        const options = {
          orientation,
          brands: await Promise.all(["empresa","cliente"].map(kind => workflow("previewProducts.brand",{projectId:11,id:Number(url.searchParams.get(kind))}))),
          paper: readPaper(url.searchParams.get('papel')),
          view: readStudioView(view ? JSON.parse(view) : undefined),
          available,
          layout: readLayout(layout ? JSON.parse(layout) : undefined, orientation),
          scale: readScale(scale ? Number(scale) : undefined),
          grid: Number.isInteger(requestedGrid) && requestedGrid >= 1000 && requestedGrid <= 50000 ? requestedGrid : undefined,
          model: model ?? undefined,
          raster: undefined as Awaited<ReturnType<typeof printMapBiomas>> | undefined,
        };
        const corridor = model === "corredor" ? corridorSheets(layers, overlap, grid, options) : undefined;
        if (url.pathname.endsWith(".json")) {
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(JSON.stringify(studioReview(layers, corridor ?? (atlas ? planSheets(layers, columns, rows, overlap, grid, options) : undefined), options)));
          return;
        }
        if (model === "uso-solo") options.raster = await printMapBiomas(layers, options);
        if (model === "relevo" || model === "topografia") options.raster = printTerrain(layers,options,model === "topografia");
        const body = corridor ? await corridorAtlas(layers, corridor, pdf, Number(url.searchParams.get("folha") ?? 0), title, options, url.searchParams.has("folha")) : atlas ? (pdf ? await atlasAngicos(layers, columns, rows, overlap, grid, title, options) :
          await atlasView(layers, columns, rows, overlap, grid, Number(url.searchParams.get("folha") ?? 0), title, options)) :
          pranchaAngicos(layers, pdf, undefined, title, await prepareStudioBases(layers,options));
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Type", pdf ? "application/pdf" : "image/svg+xml; charset=utf-8");
        if (pdf) res.setHeader("Content-Disposition", `attachment; filename="${(model ?? (atlas ? "Atlas" : "Mapa")).replace(/[^a-z0-9-]/gi,"")}-LT-Angicos-Jaguaruana-II-${options.paper}.pdf"`);
        res.end(body);
      } catch (error) {
        console.error(error);
        res.statusCode = 500;
        res.end(error instanceof Error ? error.message : "Não foi possível montar a folha A2.");
      }
    });
    server.middlewares.use("/api/trpc", async (req: any, res: any) => {
      const url = new URL(req.url, "http://127.0.0.1");
      const methods = url.pathname.slice(1).split(",");
      const batch = url.searchParams.has("batch");
      const write = req.method === "POST";
      let payload;
      try {
        if (write) {
          if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host) { res.statusCode = 403; res.end(); return; }
          const chunks: Buffer[] = [];
          let length = 0;
          for await (const chunk of req) {
            length += chunk.length;
            if (length > 12_000_000) { res.statusCode = 413; res.end(); return; }
            chunks.push(chunk);
          }
          payload = JSON.parse(Buffer.concat(chunks).toString() || "{}");
        } else {
          payload = JSON.parse(url.searchParams.get("input") || "{}");
        }
      } catch {
        res.statusCode = 400;
        res.end("Entrada inválida.");
        return;
      }
      const results = [];
      for (const [index, method] of methods.entries()) {
        try {
          const operationInput = (batch ? payload[index] : payload)?.json;
          const knowledge = /^atena\.preview(?:Plan|Run)$/.test(method) ? atlasKnowledge(String(operationInput?.text ?? ""), operationInput?.knowledge) : {text:operationInput?.text,used:[]};
          const preparedInput=operationInput && {...operationInput,text:knowledge.text};
          const data = await reviewedProduct(method,preparedInput,workflow) ?? await workflow(method, preparedInput, write);
          if(knowledge.used.length && data && (data.summary || data.studioUrl)) {
            const provenance = " Conhecimento revisado consultado: " + knowledge.used.map(item=>item.title).join("; ") + ".";
            data.knowledgeUsed=knowledge.used;
            if(data.summary)data.summary+=provenance;
            if(data.message)data.message+=provenance;
          }
          if (write && data === undefined) throw Error("Operação indisponível na prévia local.");
          results.push({ result: { data: { json: data ?? responses[method] ?? [] } } });
        } catch (error: any) {
          results.push({ error: { json: { message: error.message, code: -32600, data: { code: "BAD_REQUEST", httpStatus: 400, path: method } } } });
        }
      }
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(batch ? results : results[0]));
    });
  },
};

export default {
  ...config,
  plugins: [...(config.plugins ?? []), demoApi],
};

