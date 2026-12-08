import { useEffect, useState } from "react";
import { buildInfo, type BuildInfo } from "@shared/buildInfo";
import { CheckCircle2, AlertTriangle, Loader2, RefreshCw } from "lucide-react";

// C72 — "Versão do sistema": confronta o build embutido no bundle do cliente
// (servido ao navegador) com o build reportado pelo servidor em /api/version.
// Coincidir = o deploy aplicou o mesmo SHA em ambos; divergir = recarregue
// (cache do navegador) ou o deploy não concluiu nos dois lados.
const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("pt-BR");
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-mono text-sm">{value}</span>
    </div>
  );
}

function Card({ title, info }: { title: string; info: BuildInfo | null }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <h2 className="mb-2 text-sm font-semibold">{title}</h2>
      {info ? (
        <div>
          <Row label="SHA" value={info.sha} />
          <Row label="Branch" value={info.branch} />
          <Row label="Data do build" value={fmtTime(info.time)} />
        </div>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Consultando…</p>
      )}
    </div>
  );
}

export default function Sistema() {
  const [server, setServer] = useState<BuildInfo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    fetch("/api/version", { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
      .then((data: BuildInfo) => setServer(data))
      .catch((e) => setError(e instanceof Error ? e.message : "Falha ao consultar o servidor."))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const match = server && server.sha !== "desconhecido" && server.sha === buildInfo.sha;

  return (
    <main className="container max-w-2xl space-y-4 py-6">
      <div>
        <h1 className="text-xl font-semibold">Versão do sistema</h1>
        <p className="text-sm text-muted-foreground">
          Identidade do build servido ao navegador e do processo em execução no servidor.
          Use para confrontar o SHA implantado antes de comparar comportamento.
        </p>
      </div>

      {server && !loading && (
        match ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Cliente e servidor servem o mesmo build ({buildInfo.sha}).
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            Cliente ({buildInfo.sha}) e servidor ({server.sha}) divergem. Recarregue a página (cache) ou confirme se o deploy concluiu nos dois lados.
          </div>
        )
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" />Não foi possível consultar /api/version: {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="App (cliente, servido ao navegador)" info={buildInfo} />
        <Card title="Servidor (processo em execução)" info={loading ? null : server} />
      </div>

      <button onClick={load} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted">
        <RefreshCw className="h-4 w-4" />Reconsultar servidor
      </button>
    </main>
  );
}
