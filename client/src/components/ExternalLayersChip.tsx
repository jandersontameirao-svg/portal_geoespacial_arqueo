/**
 * Chip flutuante no MAPA PRINCIPAL listando as "camadas externas" abertas
 * (ex.: do Acervo SharePoint). Cada camada tem um botão liga/desliga (oculta
 * sem remover) e há "Limpar" para tirar todas.
 * Fica fora do MapContainer (HTML comum sobre o mapa).
 */
import { useSyncExternalStore } from "react";
import { CloudDownload, Eye, EyeOff } from "lucide-react";
import {
  subscribeExternalLayers,
  getExternalLayers,
  toggleLayerVisibility,
  clearExternalLayers,
} from "@/lib/externalMapLayers";

export default function ExternalLayersChip() {
  const layers = useSyncExternalStore(
    subscribeExternalLayers,
    getExternalLayers,
    getExternalLayers,
  );

  if (layers.length === 0) return null;

  return (
    <div className="absolute left-3 top-4 z-[900] max-w-[320px] rounded-lg border border-slate-200 bg-white/95 p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <CloudDownload className="h-3.5 w-3.5 text-sky-500" />
          Camadas do Acervo ({layers.length})
        </span>
        <button
          type="button"
          onClick={() => clearExternalLayers()}
          className="rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
        >
          Limpar
        </button>
      </div>
      <ul className="max-h-40 space-y-0.5 overflow-y-auto">
        {layers.map((layer) => {
          const visible = layer.visible !== false;
          return (
            <li
              key={layer.id}
              className="flex items-center gap-2 rounded px-1 py-0.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <span
                className={`flex-1 truncate ${visible ? "" : "text-slate-400 line-through"}`}
                title={layer.name}
              >
                {layer.name}
              </span>
              <button
                type="button"
                onClick={() => toggleLayerVisibility(layer.id)}
                className={`shrink-0 rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 ${
                  visible ? "text-sky-600" : "text-slate-400"
                }`}
                aria-label={`${visible ? "Desligar" : "Ligar"} ${layer.name}`}
                title={visible ? "Desligar (ocultar) a malha" : "Ligar (mostrar) a malha"}
              >
                {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
