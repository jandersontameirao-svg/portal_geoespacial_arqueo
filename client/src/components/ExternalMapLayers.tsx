/**
 * Overlay do MAPA PRINCIPAL (dentro do MapContainer do GlobeViewer) que desenha
 * as "camadas externas" vindas do store (ex.: arquivos abertos do Acervo
 * SharePoint). Enquadra o mapa na camada recém-adicionada.
 */
import { useEffect, useRef } from "react";
import { useSyncExternalStore } from "react";
import { GeoJSON, useMap } from "react-leaflet";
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
  const map = useMap();
  const lastFittedId = useRef<string | null>(null);

  const newest = layers[layers.length - 1];
  useEffect(() => {
    if (!newest || newest.id === lastFittedId.current) return;
    lastFittedId.current = newest.id;
    const b = newest.bounds;
    if (!b) return;
    try {
      map.fitBounds(
        [
          [b.south, b.west],
          [b.north, b.east],
        ],
        { padding: [24, 24], maxZoom: 18 },
      );
    } catch {
      /* bounds inválido — ignora */
    }
  }, [newest, map]);

  return (
    <>
      {layers.map((layer) => (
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
