/**
 * Overlay do MAPA PRINCIPAL (dentro do MapContainer do GlobeViewer) que desenha
 * as "camadas externas" vindas do store (ex.: arquivos abertos do Acervo
 * SharePoint). Enquadra o mapa na camada recém-adicionada.
 */
import { useEffect, useRef } from "react";
import { useSyncExternalStore } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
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

    // 1) Tenta os limites vindos do servidor.
    let bounds: L.LatLngBounds | null = null;
    if (newest.bounds) {
      bounds = L.latLngBounds(
        [newest.bounds.south, newest.bounds.west],
        [newest.bounds.north, newest.bounds.east],
      );
    }
    // 2) Se faltarem/forem inválidos, calcula a partir do próprio GeoJSON.
    if (!bounds || !bounds.isValid()) {
      try {
        const computed = L.geoJSON(newest.geojson as GeoJsonObject).getBounds();
        if (computed.isValid()) bounds = computed;
      } catch {
        /* geometria ilegível — ignora */
      }
    }
    if (!bounds || !bounds.isValid()) return;

    const fit = () => {
      try {
        map.fitBounds(bounds as L.LatLngBounds, { padding: [24, 24], maxZoom: 17 });
      } catch {
        /* ignora */
      }
    };
    // Enquadra agora e de novo após o mapa assentar a visão inicial (vence a corrida).
    fit();
    const t1 = setTimeout(fit, 250);
    const t2 = setTimeout(fit, 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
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
