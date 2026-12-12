import { services, type Service } from "@/data/services";
import type { ServiceDetail, ServiceKind } from "./types";
import { planningDetails } from "./planning";
import { buildDetails } from "./build";
import { repairDetails } from "./repair";
import { finishDetails } from "./finish";

export type { ServiceDetail, ServiceKind, Showcase } from "./types";

export const serviceDetails: Record<string, ServiceDetail> = {
  ...planningDetails,
  ...buildDetails,
  ...repairDetails,
  ...finishDetails,
};

/** How the services index groups services, in display order. */
export const SERVICE_GROUPS: { kind: ServiceKind; title: string; intro: string }[] = [
  {
    kind: "planning",
    title: "Before you build",
    intro: "Get the land, the ground and the drawings right before money goes into concrete.",
  },
  {
    kind: "build",
    title: "Building",
    intro: "New houses, commercial buildings and extra floors, from foundation to handover.",
  },
  {
    kind: "repair",
    title: "Repairs & upgrades",
    intro: "Leaks, faults and tired old systems fixed by our own plumbers, electricians and builders.",
  },
  {
    kind: "finish",
    title: "Finishing & interiors",
    intro: "The surfaces, woodwork and rooms you live with every day.",
  },
];

export function getServiceDetail(id: string): ServiceDetail {
  const detail = serviceDetails[id];
  if (!detail) throw new Error(`No page content for service "${id}" in src/data/serviceDetails`);
  return detail;
}

export function servicesOfKind(kind: ServiceKind): Service[] {
  return services.filter((s) => serviceDetails[s.id]?.kind === kind);
}

// Fail the build if a service is added without its own page content, or if
// a related link points at a service that does not exist.
for (const s of services) getServiceDetail(s.id);
for (const [id, d] of Object.entries(serviceDetails)) {
  for (const r of d.related) {
    if (!services.some((s) => s.id === r)) throw new Error(`${id}: unknown related service "${r}"`);
  }
}
