import { onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";

export interface WebVitalMetric {
  name: string;
  value: number;
  rating: string;
  delta: number;
  id: string;
}

type OnPerfEntry = (metric: WebVitalMetric) => void;

export function reportWebVitals(onPerfEntry?: OnPerfEntry): void {
  if (!onPerfEntry || typeof onPerfEntry !== "function") return;

  onCLS(onPerfEntry);
  onFCP(onPerfEntry);
  onLCP(onPerfEntry);
  onTTFB(onPerfEntry);
  onINP(onPerfEntry);
}

export function logVitalsToConsole(): void {
  if (import.meta.env.PROD) return;

  reportWebVitals((metric) => {
    console.log(`[Web Vitals] ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`);
  });
}

export function sendVitalsToAnalytics(metric: WebVitalMetric): void {
  const analyticsUrl = import.meta.env.VITE_ANALYTICS_URL as string | undefined;

  if (!analyticsUrl) return;

  const body = JSON.stringify(metric);

  if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
    navigator.sendBeacon(analyticsUrl, body);
  } else {
    fetch(analyticsUrl, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    });
  }
}
