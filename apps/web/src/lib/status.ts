import type { StatusKind } from "@openheard/db/schema/feedback";
import { useLoaderData } from "@tanstack/react-router";

// A status as the client sees it. Colours are hex from the database, so
// everything renders with inline styles rather than Tailwind classes.
export type StatusInfo = { key: string; label: string; color: string; kind: StatusKind; position: number; onRoadmap: boolean };

// Default statuses come from the database in English. Translate only the
// untouched defaults in the UI; custom labels are shown as their author wrote them.
const DEFAULT_LABEL_EN: Record<StatusKind, string> = {
  open: "Pending",
  review: "Under review",
  planned: "Planned",
  progress: "In progress",
  done: "Shipped",
  closed: "Closed",
};
const DEFAULT_LABEL_ES: Record<StatusKind, string> = {
  open: "Pendiente",
  review: "En revisión",
  planned: "Planificado",
  progress: "En curso",
  done: "Lanzado",
  closed: "Cerrado",
};

export function statusLabel(status: StatusInfo): string {
  return status.label === DEFAULT_LABEL_EN[status.kind] ? DEFAULT_LABEL_ES[status.kind] : status.label;
}

export function useStatuses(): StatusInfo[] {
  const root = useLoaderData({ from: "__root__" });
  return root.statuses.map((s) => ({ ...s, label: statusLabel(s) }));
}

export function findStatus(list: StatusInfo[], key: string): StatusInfo {
  const status = list.find((s) => s.key === key) ?? { key, label: key, color: "#7a7a85", kind: "open", position: 99, onRoadmap: false };
  return { ...status, label: statusLabel(status) };
}

// Roadmap order follows the kind first, so a custom status sits among its
// peers (a second "planned" status never lands after Shipped).
const KIND_ORDER: Record<StatusKind, number> = { open: 0, review: 1, planned: 2, progress: 3, done: 4, closed: 5 };
export const roadmapStatuses = (list: StatusInfo[]) =>
  list
    .filter((s) => s.onRoadmap)
    .sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.position - b.position)
    .map((s) => ({ ...s, label: statusLabel(s) }));

// Dashboard glyph per kind, used in the sidebar and the inbox.
export const KIND_ICON: Record<StatusKind, "circle-dashed" | "circle" | "circle-half" | "spinner-gap" | "check-circle" | "x-circle"> = {
  open: "circle-dashed",
  review: "circle",
  planned: "circle-half",
  progress: "spinner-gap",
  done: "check-circle",
  closed: "x-circle",
};

export const KIND_LABEL: Record<StatusKind, string> = {
  open: "Las publicaciones nuevas llegan aquí",
  review: "En revisión por el equipo",
  planned: "Acordado, aún sin empezar",
  progress: "En desarrollo",
  done: "Lanzado",
  closed: "No se hará, o combinado",
};

// Tints for chips: colour at 15 percent over the surface.
export const tint = (hex: string, alpha = 0.15) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};
