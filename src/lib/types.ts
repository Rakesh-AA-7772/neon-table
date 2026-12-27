export type ElementCategory =
  | "Nonmetal"
  | "Alkali metal"
  | "Alkaline earth metal"
  | "Transition metal"
  | "Post-transition metal"
  | "Metalloid"
  | "Halogen"
  | "Noble gas"
  | "Lanthanide"
  | "Actinide"
  | "Unclassified";

export interface ElementRecord {
  atomicNumber: number;
  symbol: string;
  name: string;
  group: number | null;
  period: number | null;
  block: string;
  category: ElementCategory;
  atomicWeight: number | null;
  electronConfiguration: string | null;
  shellConfiguration: number[];
  standardState: "Gas" | "Liquid" | "Solid" | null;
  densityGPerCm3: number | null;
  meltingPointK: number | null;
  boilingPointK: number | null;
  heatCapacityJPerGPerK: number | null;
  heatOfFusionKJPerMol: number | null;
  heatOfVaporizationKJPerMol: number | null;
  atomicRadiusPm: number | null;
  covalentRadiusPm: number | null;
  vanDerWaalsRadiusPm: number | null;
  electronegativityPauling: number | null;
  oxidationStates: number[];
  firstIonizationEnergyKJPerMol: number | null;
  thermalConductivityWPerMK: number | null;
  electronAffinityKJPerMol: number | null;
  abundanceCrustMgPerKg: number | null;
  abundanceUniversePercent: number | null;
  discovery: string | null;
  radioactive: boolean;
  discoveredBy: string | null;
  whyItMatters: string;
  uses: string[];
}

export interface ElementDataset {
  metadata: {
    title: string;
    schemaVersion: number;
    recordCount: number;
    units: Record<string, string>;
    source: string;
    sourceLicense: string;
    dataQuality: string;
  };
  elements: ElementRecord[];
}
