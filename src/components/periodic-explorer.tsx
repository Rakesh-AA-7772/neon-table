"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, Atom, BookOpen, ChevronDown, GitCompare, Info, Moon, Search,
  SlidersHorizontal, Sparkles, Sun, Thermometer, X, ArrowUpRight, Check
} from "lucide-react";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ElementRecord } from "@/lib/types";
import type { LearningDepth, TrendKey } from "@/lib/chemistry";
import {
  formatNumber, gridPosition, outerShellElectrons, phaseAtTemperature,
  trendExplanation, trendValue, configuredSubshells
} from "@/lib/chemistry";
import { AtomVisualizer } from "@/components/atom-visualizer";

interface PeriodicExplorerProps { elements: ElementRecord[]; }

const categoryOrder = [
  "Alkali metal", "Alkaline earth metal", "Transition metal", "Post-transition metal",
  "Metalloid", "Nonmetal", "Halogen", "Noble gas", "Lanthanide", "Actinide"
];
const trendOptions: { key: TrendKey; label: string }[] = [
  { key: "none", label: "Family colours" },
  { key: "atomicRadiusPm", label: "Atomic radius" },
  { key: "electronegativityPauling", label: "Electronegativity" },
  { key: "firstIonizationEnergyKJPerMol", label: "Ionization energy" },
  { key: "densityGPerCm3", label: "Density" }
];
const useOptions = ["electronics", "batteries", "living systems", "lighting", "aerospace", "research", "semiconductors"];

function phaseClass(phase: string): string { return "phase-" + phase.toLowerCase(); }
function familyClass(category: string): string { return "family-" + category.toLowerCase().replaceAll(" ", "-"); }

function ElementCard({
  element, selected, comparing, temperature, trend, trendRange, onClick
}: {
  element: ElementRecord;
  selected: boolean;
  comparing: boolean;
  temperature: number;
  trend: TrendKey;
  trendRange: { min: number; max: number };
  onClick: () => void;
}) {
  const position = gridPosition(element);
  const phase = phaseAtTemperature(element, temperature);
  const value = trendValue(element, trend);
  const ratio = value === null || trendRange.max === trendRange.min ? null :
    Math.max(0, Math.min(1, (value - trendRange.min) / (trendRange.max - trendRange.min)));
  const style: CSSProperties = { gridColumn: position.column, gridRow: position.row };
  if (trend !== "none" && ratio !== null) {
    const hue = 218 - ratio * 190;
    style.background = "linear-gradient(145deg,hsl(" + hue + " 72% 28%),hsl(" + hue + " 64% 19%))";
    style.borderColor = "hsl(" + hue + " 66% 47% / .6)";
  }
  return (
    <button type="button" className={"element-card " + familyClass(element.category) +
      (selected ? " is-selected" : "") + (comparing ? " is-comparing" : "")}
      style={style} onClick={onClick}
      aria-label={element.name + ", atomic number " + element.atomicNumber + (comparing ? ", selected for comparison" : "")}
      aria-pressed={selected || comparing}
      title={element.name + " · " + element.category + " · " + phase}>
      <span className="element-number">{element.atomicNumber}</span>
      <strong className="element-symbol">{element.symbol}</strong>
      <span className="element-name">{element.name}</span>
      <span className="element-mass">{formatNumber(element.atomicWeight, 3)}</span>
      <span className={"phase-dot " + phaseClass(phase)} title={phase + " at " + temperature + " K"} />
      {comparing && <span className="compare-check"><Check size={10} /></span>}
    </button>
  );
}

function ComparePanel({ elements, onRemove }: { elements: ElementRecord[]; onRemove: (symbol: string) => void }) {
  const [showModels, setShowModels] = useState(false);
  if (!elements.length) return null;
  const rows: { label: string; value: (element: ElementRecord) => string }[] = [
    { label: "Atomic mass", value: element => formatNumber(element.atomicWeight, 4) + " u" },
    { label: "Atomic radius", value: element => element.atomicRadiusPm === null ? "—" : String(element.atomicRadiusPm) + " pm" },
    { label: "Electronegativity", value: element => formatNumber(element.electronegativityPauling, 2) },
    { label: "1st ionization energy", value: element => element.firstIonizationEnergyKJPerMol === null ? "—" : formatNumber(element.firstIonizationEnergyKJPerMol, 1) + " kJ/mol" },
    { label: "Electron shells", value: element => element.shellConfiguration.join(" · ") || "—" },
    { label: "Family", value: element => element.category },
    { label: "Occupied subshells", value: element => configuredSubshells(element).slice(-3).map(subshell => subshell.label).join(" · ") || "Not reported" },
    { label: "Reported oxidation states", value: element => element.oxidationStates.length ? element.oxidationStates.map(state => state > 0 ? "+" + state : String(state)).join(", ") : "Not reported" }
  ];
  return (
    <section className="compare-panel" aria-label="Element comparison">
      <div className="compare-panel-title">
        <div><span className="section-kicker">SIDE BY SIDE</span><h3>Compare elements</h3></div>
        <span className="compare-count">{elements.length}/3 selected</span>
      </div>
      {elements.length < 2 && <p className="compare-hint">Select one more element to compare the properties that make each atom different.</p>}
      <button className="compare-model-toggle" type="button" onClick={() => setShowModels(value => !value)}>{showModels ? "Hide" : "Explore"} side-by-side atomic models</button>
      {showModels && <div className="compare-models">{elements.map(element => <div className="compare-model-card" key={element.symbol}><h4>{element.name} · {element.symbol}</h4><AtomVisualizer element={element} /></div>)}</div>}
      <div className="compare-table-scroll">
        <table className="compare-table">
          <thead><tr><th>Property</th>{elements.map(element => <th key={element.symbol}>
            <span className="compare-symbol">{element.symbol}</span><span className="compare-name">{element.name}</span>
            <button type="button" onClick={() => onRemove(element.symbol)} aria-label={"Remove " + element.name}><X size={13} /></button>
          </th>)}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.label}><th>{row.label}</th>{elements.map(element => <td key={element.symbol}>{row.value(element)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function ElementDrawer({ element, depth, onClose }: {
  element: ElementRecord; depth: LearningDepth; onClose: () => void;
}) {
  const initialMass = Math.round(element.atomicWeight ?? element.atomicNumber * 2);
  const [massNumber, setMassNumber] = useState(initialMass);
  const neutrons = Math.max(0, massNumber - element.atomicNumber);
  const outerElectrons = outerShellElectrons(element);
  const standardPhase = element.standardState ?? "Unknown";

  return (
    <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.aside className="element-drawer" initial={{ x: 34, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
        exit={{ x: 34, opacity: 0 }} transition={{ type: "spring", stiffness: 340, damping: 34 }}
        onClick={event => event.stopPropagation()} aria-label={element.name + " element details"}>
        <div className="drawer-topline">
          <span className="section-kicker">ELEMENT PROFILE · {String(element.atomicNumber).padStart(3, "0")}</span>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close element details"><X size={18} /></button>
        </div>
        <div className="drawer-identity">
          <div className={"drawer-symbol " + familyClass(element.category)}><span>{element.atomicNumber}</span><strong>{element.symbol}</strong></div>
          <div className="drawer-name"><h2>{element.name}</h2>
            <span>{element.category} <b>·</b> Period {element.period ?? "—"} <b>·</b> Group {element.group || "f-block"}</span>
          </div>
        </div>

        <div className="why-card">
          <span className="why-label"><Sparkles size={13} /> WHY IT MATTERS</span>
          <p>{element.whyItMatters}</p>
          <div className="use-tags">{element.uses.map(use => <span key={use}>{use}</span>)}</div>
        </div>

        <div className="drawer-stats">
          <div><span>Atomic mass</span><strong>{formatNumber(element.atomicWeight, 4)} <small>u</small></strong></div>
          <div><span>Standard phase</span><strong>{standardPhase}</strong></div>
          <div><span>Electron shells</span><strong>{element.shellConfiguration.length ? element.shellConfiguration.join(" · ") : "—"}</strong></div>
        </div>

        <AtomVisualizer key={element.symbol} element={element} />

        {depth !== "beginner" && <section className="detail-section">
          <div className="section-heading"><span className="section-kicker">STUDENT VIEW</span><h3>Electron structure & trends</h3></div>
          <div className="detail-property-grid">
            <div><span>Electron configuration</span><strong>{element.electronConfiguration ?? "Not reported"}</strong></div>
            <div><span>Outer-shell electrons</span><strong>{outerElectrons === null ? "Not reported" : String(outerElectrons)}</strong></div>
            <div><span>Electronegativity</span><strong>{formatNumber(element.electronegativityPauling, 2)}</strong></div>
            <div><span>Atomic radius</span><strong>{element.atomicRadiusPm === null ? "Not reported" : String(element.atomicRadiusPm) + " pm"}</strong></div>
            <div><span>Covalent radius</span><strong>{element.covalentRadiusPm === null ? "Not reported" : String(element.covalentRadiusPm) + " pm"}</strong></div>
            <div><span>First ionization energy</span><strong>{element.firstIonizationEnergyKJPerMol === null ? "Not reported" : formatNumber(element.firstIonizationEnergyKJPerMol, 1) + " kJ/mol"}</strong></div>
          </div>
          <div className="oxidation-block">
            <span>Reported oxidation states</span>
            <div>{element.oxidationStates.length ? element.oxidationStates.map(value => <b key={value}>{value > 0 ? "+" + value : value}</b>) : <small>Not reported in this reference</small>}</div>
          </div>
        </section>}

        {depth === "quantum" && <>
          <section className="detail-section">
            <div className="section-heading"><span className="section-kicker">DEEP DIVE</span><h3>Thermodynamics & material data</h3></div>
            <div className="detail-property-grid">
              <div><span>Melting point</span><strong>{element.meltingPointK === null ? "Not reported" : formatNumber(element.meltingPointK, 2) + " K"}</strong></div>
              <div><span>Boiling point</span><strong>{element.boilingPointK === null ? "Not reported" : formatNumber(element.boilingPointK, 2) + " K"}</strong></div>
              <div><span>Density</span><strong>{element.densityGPerCm3 === null ? "Not reported" : formatNumber(element.densityGPerCm3, 5) + " g/cm³"}</strong></div>
              <div><span>Heat capacity</span><strong>{element.heatCapacityJPerGPerK === null ? "Not reported" : formatNumber(element.heatCapacityJPerGPerK, 4) + " J/(g·K)"}</strong></div>
              <div><span>Electron affinity</span><strong>{element.electronAffinityKJPerMol === null ? "Not reported" : formatNumber(element.electronAffinityKJPerMol, 2) + " kJ/mol"}</strong></div>
              <div><span>Thermal conductivity</span><strong>{element.thermalConductivityWPerMK === null ? "Not reported" : formatNumber(element.thermalConductivityWPerMK, 3) + " W/(m·K)"}</strong></div>
            </div>
          </section>
          <section className="detail-section isotope-lab">
            <div className="section-heading"><span className="section-kicker">ISOTOPE EXPLORER</span><h3>Change the mass number</h3></div>
            <p>Isotopes have the same proton count but different neutron counts. Choose a mass number to see the nuclear arithmetic; this control does not claim that the selected isotope is stable or naturally abundant.</p>
            <label htmlFor="isotope-mass">Mass number <strong>{massNumber}</strong></label>
            <input id="isotope-mass" type="range" min={element.atomicNumber} max={element.atomicNumber + 40} value={massNumber} onChange={event => setMassNumber(Number(event.target.value))} />
            <div className="isotope-equation">
              <div><span>Protons</span><strong>{element.atomicNumber}</strong></div><span className="isotope-plus">+</span>
              <div><span>Neutrons</span><strong>{neutrons}</strong></div><span className="isotope-equals">=</span>
              <div><span>Mass number</span><strong>{massNumber}</strong></div>
            </div>
            <small className="visual-note">{element.radioactive ? "The reference flags this element as radioactive." : "The reference does not flag this element as radioactive; isotope-by-isotope stability is not encoded here."}</small>
          </section>
          <section className="detail-section spectra-section">
            <div className="section-heading"><span className="section-kicker">EMISSION SPECTRA</span><h3>Light as an atomic fingerprint</h3></div>
            {element.symbol === "H" ? <>
              <p>Hydrogen's visible Balmer lines are produced when an electron transitions down to the n = 2 level.</p>
              <div className="spectrum-lines"><i /><i /><i /><i /></div>
              <div className="spectrum-labels"><span>656.3 nm</span><span>486.1 nm</span><span>434.0 nm</span><span>410.2 nm</span></div>
            </> : <p>Element-specific emission-line wavelengths are not part of the selected reference dataset, so no spectrum is fabricated here.</p>}
          </section>
        </>}

        <div className="drawer-source"><Info size={14} /><span>Reference values can vary by measurement method, allotrope, isotope, pressure, and source. Missing entries are intentionally left unreported.</span></div>
        <button className="drawer-close" type="button" onClick={onClose}>Done exploring <ArrowUpRight size={15} /></button>
      </motion.aside>
    </motion.div>
  );
}

export function PeriodicExplorer({ elements }: PeriodicExplorerProps) {
  const [depth, setDepth] = useState<LearningDepth>("beginner");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [block, setBlock] = useState("all");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [useFilter, setUseFilter] = useState("all");
  const [temperature, setTemperature] = useState(293);
  const [trend, setTrend] = useState<TrendKey>("none");
  const [selected, setSelected] = useState<ElementRecord | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareSymbols, setCompareSymbols] = useState<string[]>([]);
  const [compareMessage, setCompareMessage] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const filteredElements = useMemo(() => elements.filter(element => {
    const text = [element.name, element.symbol, element.category, element.electronConfiguration, element.whyItMatters, ...element.uses].join(" ").toLowerCase();
    const searchMatch = !query || text.includes(query.toLowerCase());
    const familyMatch = category === "all" || element.category === category;
    const blockMatch = block === "all" || element.block === block;
    const phaseMatch = phaseFilter === "all" || phaseAtTemperature(element, temperature) === phaseFilter;
    const useMatch = useFilter === "all" || element.uses.some(use => use.toLowerCase().includes(useFilter));
    return searchMatch && familyMatch && blockMatch && phaseMatch && useMatch;
  }), [elements, query, category, block, phaseFilter, temperature, useFilter]);

  const compareElements = useMemo(() => compareSymbols
    .map(symbol => elements.find(element => element.symbol === symbol))
    .filter((element): element is ElementRecord => Boolean(element)), [elements, compareSymbols]);

  const trendRange = useMemo(() => {
    const values = elements.map(element => trendValue(element, trend)).filter((value): value is number => value !== null);
    return { min: values.length ? Math.min(...values) : 0, max: values.length ? Math.max(...values) : 1 };
  }, [elements, trend]);

  function chooseElement(element: ElementRecord) {
    if (!compareMode) { setSelected(element); return; }
    if (compareSymbols.includes(element.symbol)) {
      setCompareSymbols(current => current.filter(symbol => symbol !== element.symbol));
      setCompareMessage("");
      return;
    }
    if (compareSymbols.length >= 3) {
      setCompareMessage("Comparison is designed for up to three elements.");
      return;
    }
    setCompareSymbols(current => [...current, element.symbol]);
    setCompareMessage("");
  }

  function clearFilters() {
    setQuery(""); setCategory("all"); setBlock("all"); setPhaseFilter("all"); setUseFilter("all");
  }
  const activeFilters = Number(category !== "all") + Number(block !== "all") + Number(phaseFilter !== "all") + Number(useFilter !== "all") + Number(Boolean(query));

  return (
    <main className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Atomic Table home">
          <span className="brand-mark"><Atom size={19} strokeWidth={1.8} /></span>
          <span>ATOMIC<span className="brand-light">TABLE</span></span>
        </a>
        <div className="topbar-right">
          <span className="topbar-caption">A VISUAL FIELD GUIDE TO MATTER</span>
          <span className="element-total"><b>118</b> ELEMENTS</span>
          <button className="icon-button theme-toggle" type="button" onClick={() => setTheme(value => value === "dark" ? "light" : "dark")}
            aria-label={"Switch to " + (theme === "dark" ? "light" : "dark") + " theme"}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> THE ELEMENTS, MADE LEGIBLE</span>
          <h1>Understand the<br /><em>building blocks.</em></h1>
          <p>Explore the patterns behind everything. Start with the big picture, then zoom all the way down to electrons.</p>
        </div>
        <div className="hero-side-note"><div className="hero-orbit"><span className="hero-orbit-core" /><i /><i /><i /></div><span>ONE TABLE.<br />INFINITE CONNECTIONS.</span></div>
      </section>

      <section className="depth-bar">
        <div className="depth-label"><BookOpen size={15} /><span>LEARNING DEPTH</span></div>
        <div className="depth-switch" role="group" aria-label="Learning depth">
          <button type="button" onClick={() => setDepth("beginner")} className={depth === "beginner" ? "active" : ""}>01 <span>Beginner</span></button>
          <button type="button" onClick={() => setDepth("student")} className={depth === "student" ? "active" : ""}>02 <span>Student</span></button>
          <button type="button" onClick={() => setDepth("quantum")} className={depth === "quantum" ? "active" : ""}>03 <span>Deep dive</span></button>
        </div>
        <span className="depth-description">{depth === "beginner" ? "Stories, uses & visual patterns" : depth === "student" ? "Structure, ions & periodic trends" : "Thermodynamics & quantum models"}</span>
      </section>

      <section className="instrument-bar">
        <div className="instrument-intro">
          <span className="instrument-icon"><Thermometer size={16} /></span>
          <div><strong>Temperature explorer</strong><span>Watch the table change state</span></div>
        </div>
        <div className="temperature-control">
          <input aria-label="Temperature in kelvin" type="range" min="0" max="6000" step="1" value={temperature} onChange={event => setTemperature(Number(event.target.value))} />
          <strong>{temperature.toLocaleString("en")} <small>K</small></strong>
          <button type="button" onClick={() => setTemperature(293)} title="Reset to room temperature">293 K</button>
        </div>
        <div className="phase-legend">
          <span><i className="phase-dot phase-solid" />Solid</span><span><i className="phase-dot phase-liquid" />Liquid</span>
          <span><i className="phase-dot phase-gas" />Gas</span><span><i className="phase-dot phase-unknown" />Unknown</span>
        </div>
      </section>

      <section className="explorer-toolbar">
        <div className="search-wrap">
          <Search size={17} />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find an element, property, or use..." aria-label="Search elements" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
          <kbd>/</kbd>
        </div>
        <div className="toolbar-selects">
          <label><SlidersHorizontal size={14} /><select value={category} onChange={event => setCategory(event.target.value)} aria-label="Filter by family">
            <option value="all">All families</option>{categoryOrder.map(value => <option key={value} value={value}>{value}</option>)}
          </select><ChevronDown size={13} /></label>
          <label><select value={block} onChange={event => setBlock(event.target.value)} aria-label="Filter by block">
            <option value="all">All blocks</option><option value="s">s-block</option><option value="p">p-block</option><option value="d">d-block</option><option value="f">f-block</option>
          </select><ChevronDown size={13} /></label>
          <label><select value={phaseFilter} onChange={event => setPhaseFilter(event.target.value)} aria-label="Filter by phase at selected temperature">
            <option value="all">Any phase</option><option value="Solid">Solid</option><option value="Liquid">Liquid</option><option value="Gas">Gas</option><option value="Unknown">Unknown</option>
          </select><ChevronDown size={13} /></label>
          <label><select value={useFilter} onChange={event => setUseFilter(event.target.value)} aria-label="Filter by real-world use">
            <option value="all">Any use</option>{useOptions.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </select><ChevronDown size={13} /></label>
        </div>
        <button className={"compare-mode-button" + (compareMode ? " active" : "")} type="button"
          onClick={() => { setCompareMode(value => !value); setCompareMessage(""); }}>
          <GitCompare size={15} /> Compare <span>{compareSymbols.length || ""}</span>
        </button>
      </section>

      <section className="trend-section">
        <div className="trend-top">
          <div><span className="section-kicker">VISUALISE A PATTERN</span><h2>Periodic trends</h2></div>
          <div className="trend-select-wrap"><Activity size={15} /><select value={trend} onChange={event => setTrend(event.target.value as TrendKey)} aria-label="Choose a periodic trend">
            {trendOptions.map(option => <option value={option.key} key={option.key}>{option.label}</option>)}
          </select><ChevronDown size={13} /></div>
        </div>
        <p className="trend-explanation">{trendExplanation(trend)}{trend !== "none" ? " Values are coloured relative to the available measurements in this dataset." : ""}</p>
      </section>

      <section className="table-section">
        <div className="table-meta">
          <div><span className="section-kicker">THE PERIODIC TABLE</span><span className="result-count">{filteredElements.length} of 118 elements</span></div>
          <div className="table-actions">
            {activeFilters > 0 && <button type="button" onClick={clearFilters}>Clear filters <X size={12} /></button>}
            {compareMode && <span className="compare-instruction">Choose up to 3 elements</span>}
            <span className="table-scroll-hint">Scroll on small screens <ArrowUpRight size={12} /></span>
          </div>
        </div>
        <div className="grid-shell">
          <div className="periodic-grid">
            {filteredElements.map(element => <ElementCard key={element.atomicNumber} element={element}
              selected={selected?.symbol === element.symbol} comparing={compareSymbols.includes(element.symbol)}
              temperature={temperature} trend={trend} trendRange={trendRange} onClick={() => chooseElement(element)} />)}
            <span className="grid-label lanthanide-label">LANTHANIDES</span>
            <span className="grid-label actinide-label">ACTINIDES</span>
            <span className="grid-label block-label">f-block</span>
          </div>
        </div>
        {filteredElements.length === 0 && <div className="empty-results"><Search size={20} /><strong>No elements match those filters.</strong><button type="button" onClick={clearFilters}>Reset the table</button></div>}
        <div className="family-legend">
          {categoryOrder.map(value => <button type="button" key={value} onClick={() => setCategory(category === value ? "all" : value)} className={category === value ? "active" : ""}>
            <i className={"legend-swatch " + familyClass(value)} />{value}
          </button>)}
        </div>
      </section>

      <ComparePanel elements={compareElements} onRemove={symbol => setCompareSymbols(current => current.filter(value => value !== symbol))} />
      {compareMessage && <p className="compare-message">{compareMessage}</p>}

      <footer className="site-footer">
        <div><span className="footer-mark"><Atom size={15} /></span><strong>ATOMIC TABLE</strong><span>Curiosity, arranged.</span></div>
        <p>Reference data may be incomplete for some short-lived elements. Visual atom models are explanatory, not literal scale representations.</p>
        <a href="https://github.com/Rakesh-AA-7772/neon-table" target="_blank" rel="noreferrer">Project & data notes <ArrowUpRight size={13} /></a>
      </footer>

      <AnimatePresence>{selected && !compareMode && <ElementDrawer key={selected.symbol} element={selected} depth={depth} onClose={() => setSelected(null)} />}</AnimatePresence>
    </main>
  );
}
