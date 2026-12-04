"use client";

import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from "geojson";
import L, { type Layer } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DATA_TO_GEO_PROVINCE,
  GEO_TO_DATA_PROVINCE,
} from "@/lib/constants";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { GroupRow } from "@/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const GEO_COLORS = ["#DBEAFE", "#93C5FD", "#60A5FA", "#3B82F6", "#1D4ED8", "#1E3A8A"];
const NO_DATA_COLOR = "#E2E8F0";

interface ProvinceProperties {
  PROVINSI: string;
  KODE_PROV?: string;
  id?: string;
}

type ProvinceFeature = Feature<Polygon | MultiPolygon, ProvinceProperties>;
type ProvinceCollection = FeatureCollection<Polygon | MultiPolygon, ProvinceProperties>;

function toDataProvince(geoName: string): string {
  return GEO_TO_DATA_PROVINCE[geoName] ?? geoName;
}

function collectCoordinates(value: unknown, out: [number, number][]): void {
  if (!Array.isArray(value)) return;
  const array = value as unknown[];
  const first = array[0];
  const second = array[1];
  if (typeof first === "number" && typeof second === "number") {
    out.push([second, first]);
    return;
  }
  for (const item of array) collectCoordinates(item, out);
}

function centerOf(geometry: Geometry): [number, number] | null {
  const points: [number, number][] = [];
  if ("coordinates" in geometry) collectCoordinates(geometry.coordinates, points);
  if (points.length === 0) return null;
  let minLat = Number.POSITIVE_INFINITY;
  let maxLat = Number.NEGATIVE_INFINITY;
  let minLng = Number.POSITIVE_INFINITY;
  let maxLng = Number.NEGATIVE_INFINITY;
  for (const [lat, lng] of points) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }
  return [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
}

function colorFor(value: number, min: number, max: number): string {
  if (!Number.isFinite(value)) return NO_DATA_COLOR;
  const spread = max - min;
  const ratio = spread > 0 ? Math.min(1, Math.max(0, (value - min) / spread)) : 1;
  const index = Math.min(GEO_COLORS.length - 1, Math.floor(ratio * GEO_COLORS.length));
  return GEO_COLORS[index] ?? GEO_COLORS[GEO_COLORS.length - 1] ?? NO_DATA_COLOR;
}

export interface ProvinceFlow {
  from: string;
  to: string;
  count: number;
  netto: number;
}

export interface ProvinceMapProps {
  stats: Map<string, GroupRow>;
  metricLabel: string;
  metricValue: (row: GroupRow) => number;
  formatValue: (value: number) => string;
  /** Normalize the colour scale to the observed min/max instead of zero. */
  dataRange?: boolean;
  flows: ProvinceFlow[];
  showFlows: boolean;
  selectedProvinces: string[];
  onProvinceClick: (province: string) => void;
  height?: number;
  className?: string;
}

export function ProvinceMap({
  stats,
  metricLabel,
  metricValue,
  formatValue,
  dataRange = false,
  flows,
  showFlows,
  selectedProvinces,
  onProvinceClick,
  height = 430,
  className,
}: ProvinceMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const geoLayerRef = useRef<L.GeoJSON | null>(null);
  const flowLayerRef = useRef<L.LayerGroup | null>(null);
  const selectedRef = useRef(selectedProvinces);
  selectedRef.current = selectedProvinces;
  const [collection, setCollection] = useState<ProvinceCollection | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { minValue, maxValue } = useMemo(() => {
    const values: number[] = [];
    for (const row of stats.values()) {
      const value = metricValue(row);
      if (Number.isFinite(value)) values.push(value);
    }
    if (values.length === 0) return { minValue: 0, maxValue: 1 };
    return {
      minValue: dataRange ? Math.min(...values) : 0,
      maxValue: Math.max(...values),
    };
  }, [stats, metricValue, dataRange]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${BASE_PATH}/geojson/indonesia-38-provinces.geojson`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Batas provinsi gagal dimuat (HTTP ${response.status}).`);
        }
        return response.json() as Promise<ProvinceCollection>;
      })
      .then((data) => {
        if (!cancelled) setCollection(data);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Batas provinsi gagal dimuat.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || mapRef.current) return;
    const map = L.map(element, {
      zoomControl: true,
      scrollWheelZoom: false,
      minZoom: 3,
      maxZoom: 12,
      attributionControl: true,
    });
    map.setView([-2.4, 118.2], 4.4);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    const frame = requestAnimationFrame(() => map.invalidateSize());
    return () => {
      cancelAnimationFrame(frame);
      map.remove();
      mapRef.current = null;
      geoLayerRef.current = null;
      flowLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !collection) return;

    if (geoLayerRef.current) {
      map.removeLayer(geoLayerRef.current);
      geoLayerRef.current = null;
    }
    if (flowLayerRef.current) {
      map.removeLayer(flowLayerRef.current);
      flowLayerRef.current = null;
    }

    const selected = new Set(selectedRef.current);
    const layer = L.geoJSON(collection, {
      style: (feature) => {
        const dataName = feature ? toDataProvince((feature.properties as ProvinceProperties).PROVINSI) : "";
        const row = stats.get(dataName);
        const isSelected = selected.has(dataName);
        return {
          fillColor: row ? colorFor(metricValue(row), minValue, maxValue) : NO_DATA_COLOR,
          fillOpacity: row ? 0.9 : 0.55,
          color: isSelected ? "#0F172A" : "#FFFFFF",
          weight: isSelected ? 2 : 0.9,
          opacity: 1,
        };
      },
      onEachFeature: (feature: ProvinceFeature, geoLayer: Layer) => {
        const geoName = feature.properties.PROVINSI;
        const dataName = toDataProvince(geoName);
        const row = stats.get(dataName);
        const isSelected = selectedRef.current.includes(dataName);
        const value = row ? metricValue(row) : 0;
        const tooltip = row
          ? `<div style="min-width:170px;font-family:inherit">
              <div style="font-weight:600;color:#0F172A">${dataName}</div>
              <div style="color:#64748B;margin-top:3px">${metricLabel}: <strong style="color:#0F172A">${formatValue(value)}</strong></div>
              <div style="color:#64748B">Transaksi: <strong style="color:#0F172A">${formatNumber(row.count)}</strong></div>
              <div style="color:#64748B">Neto: <strong style="color:#0F172A">${formatCurrency(row.netto)}</strong></div>
              <div style="color:#64748B">Late rate: <strong style="color:#0F172A">${formatPercent(row.lateRate, 1)}</strong></div>
              <div style="color:#94A3B8;margin-top:4px;font-size:10px">Klik untuk memfilter provinsi pembeli</div>
            </div>`
          : `<div style="min-width:150px;font-family:inherit">
              <div style="font-weight:600;color:#0F172A">${dataName}</div>
              <div style="color:#94A3B8;margin-top:3px">Tidak ada transaksi pada filter aktif.</div>
            </div>`;
        geoLayer.bindTooltip(tooltip, {
          sticky: true,
          className: "leaflet-province-tooltip",
          direction: "top",
          opacity: 1,
        });
        const path = geoLayer as L.Path;
        path.on({
          mouseover: () => {
            path.setStyle({ weight: 2, color: "#0F172A", fillOpacity: 0.98 });
            path.bringToFront();
          },
          mouseout: () => {
            path.setStyle({
              fillColor: row ? colorFor(value, minValue, maxValue) : NO_DATA_COLOR,
              fillOpacity: row ? 0.9 : 0.55,
              color: isSelected ? "#0F172A" : "#FFFFFF",
              weight: isSelected ? 2 : 0.9,
              opacity: 1,
            });
          },
          click: () => onProvinceClick(dataName),
        });
      },
    }).addTo(map);
    geoLayerRef.current = layer;

    if (!map.getBounds().isValid() || map.getZoom() === 4.4) {
      const bounds = layer.getBounds();
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [12, 12] });
    }

    if (showFlows && flows.length > 0) {
      const centers = new Map<string, [number, number]>();
      for (const feature of collection.features) {
        const dataName = toDataProvince(feature.properties.PROVINSI);
        const center = centerOf(feature.geometry);
        if (center) centers.set(dataName, center);
      }
      const flowLayer = L.layerGroup();
      for (const flow of flows) {
        const from = centers.get(flow.from);
        const to = centers.get(flow.to);
        if (!from || !to) continue;
        const weight = 0.8 + Math.min(3.6, flow.count / 24);
        const tooltip = `<div style="min-width:180px;font-family:inherit">
          <div style="font-weight:600;color:#0F172A">${flow.from} → ${flow.to}</div>
          <div style="color:#64748B;margin-top:3px">Transaksi: <strong style="color:#0F172A">${formatNumber(flow.count)}</strong></div>
          <div style="color:#64748B">Neto: <strong style="color:#0F172A">${formatCurrency(flow.netto)}</strong></div>
          <div style="color:#94A3B8;margin-top:3px;font-size:10px">Rute provinsi, bukan jarak pengiriman.</div>
        </div>`;
        if (flow.from === flow.to) {
          L.circleMarker(from, {
            radius: Math.min(9, 3 + flow.count / 12),
            color: "#1D4ED8",
            weight: 1,
            fillColor: "#60A5FA",
            fillOpacity: 0.55,
          })
            .bindTooltip(tooltip, {
              sticky: true,
              className: "leaflet-province-tooltip",
              direction: "top",
              opacity: 1,
            })
            .addTo(flowLayer);
        } else {
          L.polyline([from, to], {
            color: "#1D4ED8",
            weight,
            opacity: 0.42,
            dashArray: "1 0",
          })
            .bindTooltip(tooltip, {
              sticky: true,
              className: "leaflet-province-tooltip",
              direction: "top",
              opacity: 1,
            })
            .addTo(flowLayer);
        }
      }
      flowLayer.addTo(map);
      flowLayerRef.current = flowLayer;
    }

    const frame = requestAnimationFrame(() => map.invalidateSize());
    return () => cancelAnimationFrame(frame);
  }, [
    collection,
    stats,
    metricLabel,
    metricValue,
    formatValue,
    dataRange,
    minValue,
    maxValue,
    flows,
    showFlows,
    onProvinceClick,
  ]);

  return (
    <div
      className={cn("relative overflow-hidden rounded-md border border-border", className)}
      style={{ height }}
    >
      <div ref={containerRef} className="h-full w-full" aria-label={`Peta choropleth ${metricLabel}`} />

      <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-md border border-border bg-white/95 px-3 py-2 shadow-card backdrop-blur">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {metricLabel}
        </p>
        <div
          className="mt-1 h-2 w-36 rounded-full"
          style={{ background: `linear-gradient(to right, ${GEO_COLORS.join(",")})` }}
        />
        <div className="mt-0.5 flex w-36 justify-between text-[9px] text-slate-500">
          <span>{formatValue(minValue)}</span>
          <span>{formatValue(maxValue)}</span>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-[9px] text-slate-500">
          <span className="inline-block h-2 w-2 rounded-sm bg-slate-300" />
          Tanpa data pada filter aktif
        </p>
        {showFlows ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-[9px] text-slate-500">
            <span className="inline-block h-0.5 w-4 rounded bg-[#1D4ED8]" />
            Arus penjual → pembeli
          </p>
        ) : null}
      </div>

      <div className="pointer-events-none absolute right-3 top-3 z-[500] rounded-md border border-border bg-white/95 px-2 py-1 text-[10px] text-slate-500 shadow-card">
        {formatNumber(stats.size)} provinsi · klik untuk filter
      </div>

      {!collection && !error ? (
        <div className="absolute inset-0 z-[600] flex flex-col items-center justify-center gap-2 bg-slate-50/80">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          <p className="text-xs text-slate-500">Memuat batas 38 provinsi…</p>
        </div>
      ) : null}

      {error ? (
        <div className="absolute inset-0 z-[600] flex flex-col items-center justify-center gap-2 bg-slate-50/95 px-6 text-center">
          <TriangleAlert className="h-5 w-5 text-danger" />
          <p className="text-xs font-medium text-foreground">Peta gagal dimuat</p>
          <p className="max-w-sm text-[11px] leading-5 text-slate-500">{error}</p>
        </div>
      ) : null}
    </div>
  );
}

export { DATA_TO_GEO_PROVINCE };
