import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useInstitutionalLayers } from "./InstitutionalMapLayers";
import { IndeCatalogPanel } from "./IndeCatalogLayers";
import { Checkbox } from "./ui/checkbox";
import { Button } from "./ui/button";
import {
  INSTITUTIONAL_PUBLISHERS,
  institutionalPublisher,
  institutionalTitle,
  institutionalEdition,
  type InstitutionalPublishedLayer,
  type InstitutionalSource,
} from "@/lib/institutionalLayers";

/**
 * Classificação temática curada das fontes oficiais reais (C59).
 * Deriva o tema do publicador e, para o IBGE, de palavras-chave reais do nome
 * lógico da camada. Não inventa temas sem fonte: só aparecem temas com camada.
 */
function institutionalTheme(publisher: string, logicalLayer: string): string {
  if (publisher === "IPHAN") return "Patrimônio e arqueologia";
  if (publisher === "FUNAI" || publisher === "INCRA") return "Fundiário";
  if (publisher === "IBGE") {
    const key = logicalLayer.toLowerCase();
    if (/(relevo|altimetr|hipso|topograf|declivi)/.test(key)) return "Relevo";
    if (/(hidro|[áa]gua|bacia|\brio\b|drenagem|massa.?d)/.test(key)) return "Águas";
    if (/(uso|cobertura|vegeta|\bsolo\b)/.test(key)) return "Uso e cobertura do solo";
    if (/(rodovi|transporte|energ|infraestrut|ferrov|duto)/.test(key)) return "Infraestrutura";
    return "Limites e base territorial";
  }
  return "Outras fontes";
}

/** Ordem estável de exibição dos temas; temas fora da lista vão ao fim. */
const THEME_ORDER = [
  "Fundiário",
  "Patrimônio e arqueologia",
  "Limites e base territorial",
  "Relevo",
  "Águas",
  "Uso e cobertura do solo",
  "Infraestrutura",
  "Outras fontes",
];

/** Linha de camada compartilhada pelas visões Por instituição e Por tema. */
function LayerRow({
  layer,
  publisher,
  source,
}: {
  layer: InstitutionalPublishedLayer;
  publisher: string;
  source: InstitutionalSource | undefined;
}) {
  const { viewMode, enabled, toggle, statuses, isError, queryViewport } =
    useInstitutionalLayers();
  const is3d = viewMode === "3d";
  const variant = layer.selected;
  const reference = variant ?? layer.primary;
  const isWfs = reference?.serviceType === "wfs";
  const status = variant ? statuses[variant.id] : undefined;
  const checked = !!variant && enabled.includes(variant.id);
  return (
    <article className="min-w-0 space-y-2 rounded-lg border border-border p-2">
      <label className="flex items-start gap-2">
        <Checkbox
          className="mt-0.5 shrink-0"
          checked={checked}
          disabled={is3d || !variant || isError || source?.status === "blocked"}
          onCheckedChange={value => variant && toggle(variant.id, value === true)}
          aria-label={`${isWfs ? "Habilitar consulta WFS" : "Exibir WMS"} ${reference?.remoteLayer ?? layer.logicalLayer}`}
        />
        <span className="min-w-0 flex-1">
          <span className="block font-medium break-words">
            {reference ? institutionalTitle(reference) : layer.logicalLayer}
          </span>
          <span className="block text-xs text-muted-foreground">
            Fonte: {publisher} ·{" "}
            {reference?.serviceType.toUpperCase() ?? "OGC"} · edição{" "}
            {reference ? institutionalEdition(reference) : "não declarada"}
          </span>
        </span>
      </label>
      {reference && (
        <p className="break-all text-[10px] text-muted-foreground">
          {reference.remoteLayer}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Saúde do catálogo: {reference?.health ?? "indisponível"}
        {layer.isFallback ? " · fonte alternativa" : ""}. {layer.reason}
      </p>
      {isWfs ? (
        <>
          <p className="text-xs text-muted-foreground">
            Feições apenas em memória. Aproxime para até 2° por eixo; limite de 50
            feições por consulta.
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full"
            disabled={is3d || !checked || !variant || status?.state === "loading"}
            onClick={() => variant && queryViewport(variant.id)}
          >
            {status?.state === "loading" ? "Consultando…" : "Consultar recorte"}
          </Button>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          Imagem WMS; não oferece contagem vetorial nem análise.
        </p>
      )}
      <div
        aria-live="polite"
        className={`text-xs ${status?.state === "error" ? "text-destructive" : "text-muted-foreground"}`}
      >
        {is3d
          ? "Exibição disponível somente em 2D."
          : (status?.message ??
            (checked
              ? isWfs
                ? "Consulta habilitada. Clique em Consultar recorte; nenhum WFS foi solicitado."
                : "Aguardando carregamento das imagens…"
              : "Desligada por padrão; habilite manualmente."))}
        {checked && status?.queriedAt && (
          <p className="mt-1">
            Consulta: {new Date(status.queriedAt).toLocaleString("pt-BR")}. Mover
            o mapa não atualiza o recorte automaticamente; consulte novamente.
          </p>
        )}
        {checked && status?.attribution && (
          <p className="mt-1 break-words">{status.attribution}</p>
        )}
      </div>
    </article>
  );
}

export default function InstitutionalLayersPanel() {
  const { user } = useAuth();
  const {
    layers,
    sources,
    sourcesError,
    sourcesLoading,
    isLoading,
    isError,
    refetch,
    viewMode,
  } = useInstitutionalLayers();
  const is3d = viewMode === "3d";
  const [grouping, setGrouping] = useState<"institution" | "theme">("institution");
  const sourceFor = (publisher: string) =>
    sources.find(item => item.publisher === publisher);
  return (
    <section
      className="min-w-0 space-y-3 p-2 text-sm"
      aria-label="Catálogo institucional remoto"
      data-testid="institutional-layers-panel"
    >
      <div>
        <h3 className="font-semibold">GeoServer · serviços institucionais</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Escolha a instituição e marque uma camada para exibir no mapa.
          Nenhum arquivo é importado para o projeto.
        </p>
      </div>
      <IndeCatalogPanel />
      <details className="rounded-lg border p-2">
      <summary className="cursor-pointer py-1 font-medium">Conectores cadastrados · IBGE, IPHAN, FUNAI e INCRA</summary>
      {is3d && (
        <p
          className="rounded border border-amber-500/40 p-2 text-xs"
          role="status"
        >
          Volte ao modo 2D para exibir e consultar camadas institucionais. A
          navegação do globo permanece disponível.
        </p>
      )}
      {isLoading && (
        <p role="status" className="text-xs">
          Carregando catálogo publicado…
        </p>
      )}
      {sourcesLoading && (
        <p role="status" className="text-xs">
          Carregando origens IPHAN, FUNAI e INCRA…
        </p>
      )}
      {sourcesError && (
        <p role="alert" className="text-xs text-destructive">
          Erro no catálogo institucional: não foi possível consultar IPHAN,
          FUNAI e INCRA. O catálogo IBGE permanece independente.{" "}
          <button type="button" className="underline" onClick={refetch}>
            Tentar novamente
          </button>
        </p>
      )}
      {isError && (
        <p role="alert" className="text-xs text-destructive">
          Catálogo indisponível.{" "}
          <button type="button" onClick={refetch} className="underline">
            Tentar novamente
          </button>
        </p>
      )}
      {!isLoading && !isError && layers.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Nenhuma camada institucional publicada e disponível neste catálogo.
          Não há conexão remota habilitada automaticamente.
        </p>
      )}
      {!isLoading && !isError && layers.length > 0 && (
        <div
          role="group"
          aria-label="Organização do catálogo institucional"
          className="flex flex-wrap items-center gap-1 text-xs"
        >
          <span className="text-muted-foreground">Organizar:</span>
          <button
            type="button"
            aria-pressed={grouping === "institution"}
            onClick={() => setGrouping("institution")}
            className={`rounded px-2 py-1 focus-visible:outline-2 ${grouping === "institution" ? "bg-primary text-primary-foreground" : "border"}`}
          >
            Por instituição
          </button>
          <button
            type="button"
            aria-pressed={grouping === "theme"}
            onClick={() => setGrouping("theme")}
            className={`rounded px-2 py-1 focus-visible:outline-2 ${grouping === "theme" ? "bg-primary text-primary-foreground" : "border"}`}
          >
            Por tema
          </button>
        </div>
      )}

      {grouping === "institution" &&
        INSTITUTIONAL_PUBLISHERS.map(publisher => {
          const group = layers.filter(
            layer =>
              institutionalPublisher(layer.selected ?? layer.primary) ===
              publisher
          );
          const source = sourceFor(publisher);
          return (
            <div key={publisher} className="space-y-2" data-publisher={publisher}>
              <h4 className="font-semibold">{publisher}</h4>
              {source?.status === "blocked" && (
                <div
                  className="rounded border border-amber-500/40 p-2 text-xs"
                  role="status"
                >
                  <p className="font-medium">
                    {source.label} · {source.title}
                  </p>
                  <p>
                    Origem bloqueada:{" "}
                    {source.blocker || "Validação estrita pendente."}
                  </p>
                  <p>
                    Edição: {source.edition || "não declarada"}. Sem exibição ou
                    consulta habilitada.
                  </p>
                </div>
              )}
              {source?.status === "validated" && group.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  {source.title} · origem validada; nenhuma camada publicada
                  disponível. Cadastro somente por administrador; nada é
                  conectado automaticamente.
                </p>
              )}
              {publisher === "IBGE" && group.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Nenhuma camada IBGE publicada disponível.
                </p>
              )}
              {group.map(layer => (
                <LayerRow
                  key={layer.logicalLayer}
                  layer={layer}
                  publisher={publisher}
                  source={source}
                />
              ))}
            </div>
          );
        })}

      {grouping === "theme" &&
        (() => {
          const rows = layers.flatMap(layer => {
            const publisher = institutionalPublisher(
              layer.selected ?? layer.primary
            );
            return publisher ? [{ layer, publisher }] : [];
          });
          const byTheme = new Map<
            string,
            { layer: InstitutionalPublishedLayer; publisher: string }[]
          >();
          for (const entry of rows) {
            const theme = institutionalTheme(
              entry.publisher,
              entry.layer.logicalLayer
            );
            byTheme.set(theme, [...(byTheme.get(theme) ?? []), entry]);
          }
          const themes = Array.from(byTheme.keys()).sort((a, b) => {
            const ra = THEME_ORDER.indexOf(a);
            const rb = THEME_ORDER.indexOf(b);
            return (
              (ra < 0 ? THEME_ORDER.length : ra) -
                (rb < 0 ? THEME_ORDER.length : rb) ||
              a.localeCompare(b, "pt-BR")
            );
          });
          if (themes.length === 0) {
            return (
              <p className="text-xs text-muted-foreground">
                Nenhuma camada publicada para agrupar por tema. O diagnóstico de
                cada fonte está na visão “Por instituição”.
              </p>
            );
          }
          return (
            <>
              <p className="text-[11px] text-muted-foreground">
                Tema → fonte → subcamada. O diagnóstico de cada fonte (origem,
                bloqueio, edição) permanece na visão “Por instituição”. WMS é
                imagem; WFS é vetor analítico.
              </p>
              {themes.map(theme => (
                <div key={theme} className="space-y-2" data-theme={theme}>
                  <h4 className="font-semibold">{theme}</h4>
                  {byTheme.get(theme)!.map(({ layer, publisher }) => (
                    <LayerRow
                      key={`${publisher}:${layer.logicalLayer}`}
                      layer={layer}
                      publisher={publisher}
                      source={sourceFor(publisher)}
                    />
                  ))}
                </div>
              ))}
            </>
          );
        })()}
      <p className="text-xs text-muted-foreground">
        API estatística indisponível / verificação pendente. Nenhum indicador
        estatístico é calculado nesta visualização.
      </p>
      {user?.role === "admin" && (
        <Link
          href="/admin/ogc-catalog"
          className="inline-block text-xs text-orange-700 underline dark:text-orange-300"
        >
          Gerenciar catálogo GeoServer
        </Link>
      )}
      </details>
    </section>
  );
}
