"use client";

import type { EChartsOption } from "echarts";
import type { EChartsType } from "echarts/core";
import { useEffect, useRef } from "react";
import { echarts } from "@/lib/charts/register";
import { cn } from "@/lib/utils";

export interface ChartClickEvent {
  componentType?: string;
  seriesType?: string;
  seriesName?: string;
  name?: string;
  value?: unknown;
  data?: unknown;
  dataIndex?: number;
}

export interface EChartProps {
  option: EChartsOption;
  height?: number;
  className?: string;
  ariaLabel: string;
  chartRef?: React.MutableRefObject<EChartsType | null>;
  onPointClick?: (event: ChartClickEvent) => void;
}

export function EChart({
  option,
  height = 280,
  className,
  ariaLabel,
  chartRef,
  onPointClick,
}: EChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const localRef = useRef<EChartsType | null>(null);
  const clickRef = useRef(onPointClick);
  clickRef.current = onPointClick;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const instance = echarts.init(element, undefined, { renderer: "canvas" });
    localRef.current = instance;
    if (chartRef) chartRef.current = instance;

    instance.on("click", (params) => {
      clickRef.current?.({
        componentType: params.componentType,
        seriesType: params.seriesType,
        seriesName: params.seriesName,
        name: params.name,
        value: params.value,
        data: params.data,
        dataIndex: params.dataIndex,
      });
    });

    const observer = new ResizeObserver(() => {
      instance.resize();
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      instance.dispose();
      localRef.current = null;
      if (chartRef) chartRef.current = null;
    };
    // The instance is intentionally created once per mounted container.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const instance = localRef.current;
    if (!instance) return;
    instance.setOption(option, { notMerge: true, lazyUpdate: false });
  }, [option]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={cn("w-full", className)}
      style={{ height }}
    />
  );
}
