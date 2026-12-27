import { PeriodicExplorer } from "@/components/periodic-explorer";
import dataset from "@/data/elements.json";
import type { ElementRecord } from "@/lib/types";

export default function Home() {
  const elements = dataset.elements as ElementRecord[];
  return <PeriodicExplorer elements={elements} />;
}
