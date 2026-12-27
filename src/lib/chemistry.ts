"use client";

import type { ElementRecord } from "@/lib/types";

export type LearningDepth = "beginner" | "student" | "quantum";
export type TrendKey = "none" | "atomicRadiusPm" | "electronegativityPauling" | "firstIonizationEnergyKJPerMol" | "densityGPerCm3";

export function phaseAtTemperature(element: ElementRecord, kelvin: number): string {
  const melting = element.meltingPointK;
  const boiling = element.boilingPointK;
  if (melting !== null && boiling !== null) {
    if (kelvin < melting) return "Solid";
    if (kelvin < boiling) return "Liquid";
    return "Gas";
  }
  if (melting === null && boiling !== null) return kelvin < boiling ? "Unknown" : "Gas";
  if (melting !== null && boiling === null) return kelvin < melting ? "Solid" : "Unknown";
  return "Unknown";
}

export function gridPosition(element: ElementRecord): { column: number; row: number } {
  if (element.atomicNumber >= 57 && element.atomicNumber <= 71) return { column: element.atomicNumber - 54, row: 8 };
  if (element.atomicNumber >= 89 && element.atomicNumber <= 103) return { column: element.atomicNumber - 86, row: 9 };
  return { column: element.group ?? 18, row: element.period ?? 7 };
}

export function adjustedShells(element: ElementRecord, charge: number): number[] {
  const shells = element.shellConfiguration.slice();
  if (charge > 0) {
    let remaining = charge;
    for (let index = shells.length - 1; index >= 0 && remaining > 0; index--) {
      const removed = Math.min(shells[index], remaining);
      shells[index] -= removed;
      remaining -= removed;
    }
  } else if (charge < 0) {
    let remaining = Math.abs(charge);
    for (let index = shells.length - 1; remaining > 0 && index < 7; index++) {
      if (shells[index] === undefined) shells[index] = 0;
      const capacity = 2 * (index + 1) * (index + 1);
      const added = Math.min(capacity - shells[index], remaining);
      shells[index] += added;
      remaining -= added;
    }
  }
  while (shells.length > 1 && shells[shells.length - 1] === 0) shells.pop();
  return shells;
}

export interface Subshell {
  label: string;
  principal: number;
  type: "s" | "p" | "d" | "f";
  electrons: number;
}

export function configuredSubshells(element: ElementRecord): Subshell[] {
  if (!element.electronConfiguration) return [];
  return Array.from(element.electronConfiguration.matchAll(/(\d)([spdf])(\d+)/g)).map(match => ({
    label: match[1] + match[2],
    principal: Number(match[1]),
    type: match[2] as Subshell["type"],
    electrons: Number(match[3])
  }));
}

export function outerOrbital(element: ElementRecord): Subshell | null {
  const shells = configuredSubshells(element);
  if (!shells.length) return null;
  const blockOrbitals = shells.filter(shell => shell.type === element.block);
  const candidates = blockOrbitals.length ? blockOrbitals : shells;
  return candidates.reduce((outer, current) => current.principal > outer.principal ? current : outer);
}

export function outerShellElectrons(element: ElementRecord): number | null {
  return element.shellConfiguration.length ? element.shellConfiguration[element.shellConfiguration.length - 1] : null;
}

export function trendValue(element: ElementRecord, trend: TrendKey): number | null {
  if (trend === "none") return null;
  const value = element[trend];
  return typeof value === "number" ? value : null;
}

export function trendExplanation(trend: TrendKey): string {
  const explanations: Record<TrendKey, string> = {
    none: "Explore the table by element family.",
    atomicRadiusPm: "Atomic radius generally grows down a group as new electron shells are added, and tends to shrink across a period as the nucleus pulls on electrons more strongly.",
    electronegativityPauling: "Electronegativity generally rises toward the upper-right: small atoms with a strong effective nuclear pull attract shared electrons more strongly.",
    firstIonizationEnergyKJPerMol: "First ionization energy generally rises across a period and falls down a group because outer electrons become harder or easier to remove.",
    densityGPerCm3: "Density depends on both atomic mass and how closely atoms pack. Its pattern is less regular than the other periodic trends."
  };
  return explanations[trend];
}

export function formatNumber(value: number | null, digits = 3): string {
  if (value === null || !Number.isFinite(value)) return "Not reported";
  return new Intl.NumberFormat("en", { maximumFractionDigits: digits }).format(value);
}

export function orbitalTypeLabel(type: string): string {
  const labels: Record<string, string> = { s: "s · spherical", p: "p · two-lobed", d: "d · multi-lobed", f: "f · complex" };
  return labels[type] ?? "orbital";
}
