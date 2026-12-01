/**
 * Overlay do MAPA PRINCIPAL (dentro do MapContainer do GlobeViewer) que desenha
 * as "camadas externas" vindas do store (ex.: arquivos abertos do Acervo
 * SharePoint). O enquadramento/zoom na camada nova é feito pelo GlobeViewer
 * (usando o estado dele), para cooperar com o MapViewSync.
 */
import { useSyncExternalStore } from "react";
import { GeoJSON } from "react-leaflet";
import type { GeoJsonObject } from "geojson";
import {
  subscribeExternalLayers,
  getExternalLayers,
} from "@/lib/externalMapLayers";

export default function ExternalMapLayers() {
  const layers = useSyncExternalStore(
    subscribeExternalLayers,
    getExternalLayers,
    getExternalLayers,
  );

  return (
    <>
      {layers.filter((layer) => layer.visible !== false).map((layer) => (
        <GeoJSON
          key={layer.id}
          data={layer.geojson as GeoJsonObject}
          style={{ color: "#0284c7", weight: 2, fillOpacity: 0.2 }}
          onEachFeature={(feature, leafletLayer) => {
            const props = (feature.properties ?? {}) as Record<string, unknown>;
            const entries = Object.entries(props).slice(0, 12);
            const header = `<b>${layer.name}</b>`;
            const body = entries
              .map(([k, v]) => `${k}: ${String(v)}`)
              .join("<br/>");
            leafletLayer.bindPopup(body ? `${header}<br/>${body}` : header);
          }}
        />
      ))}
    </>
  );
}
