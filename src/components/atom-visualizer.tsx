"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import * as THREE from "three";
import type { ElementRecord } from "@/lib/types";
import { adjustedShells, configuredSubshells, outerOrbital, orbitalTypeLabel } from "@/lib/chemistry";

function Nucleus({ protons, neutrons }: { protons: number; neutrons: number }) {
  const particles = Array.from({ length: 12 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 12;
    return { x: Math.cos(angle) * (index % 2 ? 5 : 8), y: Math.sin(angle) * (index % 2 ? 5 : 8), neutron: index % 3 === 0 };
  });
  return (
    <div className="nucleus-wrap" aria-label={String(protons) + " protons and " + String(neutrons) + " neutrons in the nucleus"}>
      <div className="nucleus-core">
        {particles.map((particle, index) => (
          <span key={index} className={particle.neutron ? "nucleus-dot neutron" : "nucleus-dot proton"}
            style={{ left: "50%", top: "50%", transform: "translate(" + particle.x + "px," + particle.y + "px)" }} />
        ))}
      </div>
      <span className="nucleus-label">p+ {protons}</span>
      <span className="nucleus-subtitle">{neutrons} n⁰</span>
    </div>
  );
}

function BohrModel({ element, charge, speed, selectedShell, onShell }: {
  element: ElementRecord; charge: number; speed: number; selectedShell: number | null; onShell: (shell: number) => void;
}) {
  const shells = adjustedShells(element, charge);
  const neutrons = Math.max(0, Math.round(element.atomicWeight ?? element.atomicNumber * 2) - element.atomicNumber);
  return (
    <div className="bohr-stage">
      <div className="bohr-canvas">
        {shells.map((count, index) => {
          const shell = index + 1;
          const radius = 31 + shell * 18;
          return (
            <button key={shell} type="button" className={"shell-ring" + (selectedShell === shell ? " is-focused" : "")}
              aria-label={"Select " + ["K", "L", "M", "N", "O", "P", "Q"][index] + " shell"}
              title={"Shell " + ["K", "L", "M", "N", "O", "P", "Q"][index] + ": " + count + " electrons"}
              onClick={() => onShell(shell)}
              style={{ width: radius * 2, height: radius * 2, animationDuration: String(34 / speed + shell * 2) + "s", zIndex: 10 - shell }}>
              {Array.from({ length: count }, (_, electronIndex) => {
                const angle = (360 / Math.max(count, 1)) * electronIndex;
                return <span className="orbit-electron" key={electronIndex}
                  style={{ transform: "translate(-50%, -50%) rotate(" + angle + "deg) translateY(-" + (radius - 1) + "px) rotate(-" + angle + "deg)" }} />;
              })}
            </button>
          );
        })}
        <Nucleus protons={element.atomicNumber} neutrons={neutrons} />
      </div>
      <div className="shell-key">
        {shells.map((count, index) => <button key={index} className="shell-key-item" type="button" onClick={() => onShell(index + 1)}>
          <span>{["K", "L", "M", "N", "O", "P", "Q"][index]}</span><strong>{count}</strong>
        </button>)}
      </div>
    </div>
  );
}

function createOrbitalGeometry(atomicNumber: number, orbitalType: string): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  let seed = atomicNumber * 7919 + orbitalType.charCodeAt(0) * 131;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let attempt = 0; attempt < 180000 && positions.length < 42000; attempt++) {
    const x = (random() * 2 - 1) * 1.55;
    const y = (random() * 2 - 1) * 1.55;
    const z = (random() * 2 - 1) * 1.55;
    const r = Math.sqrt(x * x + y * y + z * z);
    if (r > 1.55) continue;
    const radial = Math.exp(-2.15 * r);
    let wave = 1;
    if (orbitalType === "p") wave = x / (r + 0.04);
    if (orbitalType === "d") wave = (x * x - y * y) / (r * r + 0.08);
    if (orbitalType === "f") wave = (z * (5 * z * z - 3 * r * r)) / (r * r * r + 0.08);
    const probability = Math.min(0.98, radial * (orbitalType === "s" ? 1 : 1.6 * wave * wave));
    if (random() > probability) continue;
    positions.push(x, y, z);
    colors.push(wave >= 0 ? 0.34 : 0.93, wave >= 0 ? 0.79 : 0.38, wave >= 0 ? 1 : 0.68);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function OrbitalCloud({ element, orbitalType }: { element: ElementRecord; orbitalType: string }) {
  const geometry = useMemo(() => createOrbitalGeometry(element.atomicNumber, orbitalType), [element.atomicNumber, orbitalType]);
  return <points geometry={geometry}><pointsMaterial size={0.025} sizeAttenuation transparent opacity={0.72} vertexColors depthWrite={false} /></points>;
}

function QuantumScene({ element, orbitalType }: { element: ElementRecord; orbitalType: string }) {
  return <>
    <ambientLight intensity={0.9} />
    <pointLight position={[4, 4, 4]} intensity={24} color="#9bdcff" />
    <mesh><sphereGeometry args={[0.075, 28, 28]} /><meshStandardMaterial color="#f4c879" emissive="#73451b" emissiveIntensity={0.85} /></mesh>
    <OrbitalCloud element={element} orbitalType={orbitalType} />
    <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.45} />
  </>;
}

function DeBroglieWave({ element, level, setLevel }: { element: ElementRecord; level: number; setLevel: (value: number) => void }) {
  const points = useMemo(() => {
    const values: string[] = [];
    for (let index = 0; index <= 560; index++) {
      const angle = (Math.PI * 2 * index) / 560;
      const radius = 72 + Math.sin(level * angle) * 11;
      values.push((180 + Math.cos(angle) * radius).toFixed(2) + "," + (108 + Math.sin(angle) * radius * 0.68).toFixed(2));
    }
    return values.join(" ");
  }, [level]);
  return (
    <div className="wave-lesson">
      <svg viewBox="0 0 360 216" role="img" aria-label={"Standing wave at level " + level}>
        <ellipse cx="180" cy="108" rx="72" ry="49" fill="none" stroke="var(--line-strong)" strokeDasharray="4 6" />
        <polyline points={points} fill="none" stroke="#69c9f1" strokeWidth="3" strokeLinecap="round" />
        <circle cx="180" cy="108" r="14" fill="#f1bd69" /><circle cx="180" cy="108" r="5" fill="#fff0c8" />
        {Array.from({ length: level * 2 }, (_, index) => {
          const angle = (Math.PI * 2 * index) / (level * 2);
          return <circle key={index} cx={180 + Math.cos(angle) * 72} cy={108 + Math.sin(angle) * 49} r="3.5" fill="#f3d897" />;
        })}
      </svg>
      <div className="wave-controls">
        <label htmlFor="wave-level">Standing-wave level <strong>n = {level}</strong></label>
        <input id="wave-level" type="range" min="1" max="6" step="1" value={level} onChange={event => setLevel(Number(event.target.value))} />
      </div>
      <p>For a circular standing wave, the circumference fits an integer number of de Broglie wavelengths: <strong>2πr = nλ</strong>. This is a teaching analogy for quantised states, not a literal electron track.</p>
      <span className="visual-note">Illustrative wave model · {element.symbol} has {element.atomicNumber} electrons in its neutral atom.</span>
    </div>
  );
}

export function AtomVisualizer({ element }: { element: ElementRecord }) {
  const [model, setModel] = useState<"planetary" | "quantum">("planetary");
  const [quantumView, setQuantumView] = useState<"cloud" | "wave">("cloud");
  const [charge, setCharge] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [selectedShell, setSelectedShell] = useState<number | null>(null);
  const outer = outerOrbital(element);
  const subshells = configuredSubshells(element);
  const orbitalType = outer?.type ?? "s";
  const [waveLevel, setWaveLevel] = useState(Math.min(6, Math.max(1, outer?.principal ?? 1)));
  const orbitalCount = (type: string) => type === "s" ? 1 : type === "p" ? 3 : type === "d" ? 5 : 7;

  return (
    <section className="atom-visualizer">
      <div className="visualizer-heading">
        <div><span className="section-kicker">ATOMIC STRUCTURE</span><h3>See inside the atom</h3></div>
        <div className="model-switch" role="group" aria-label="Atomic model">
          <button className={model === "planetary" ? "active" : ""} type="button" onClick={() => setModel("planetary")}>Bohr</button>
          <button className={model === "quantum" ? "active" : ""} type="button" onClick={() => setModel("quantum")}>Quantum</button>
        </div>
      </div>

      {model === "planetary" ? <>
        <div className="visualizer-canvas bohr-viewport"><BohrModel element={element} charge={charge} speed={speed} selectedShell={selectedShell} onShell={setSelectedShell} /></div>
        <div className="visualizer-tools">
          <div className="ion-control"><span>Ion simulator · conceptual</span>
            <div className="stepper">
              <button type="button" onClick={() => setCharge(value => Math.max(-3, value - 1))} aria-label="Add one electron"><span>+</span></button>
              <strong>{charge === 0 ? "Neutral" : (charge > 0 ? "+" : "−") + Math.abs(charge)}</strong>
              <button type="button" onClick={() => setCharge(value => Math.min(element.atomicNumber, value + 1))} aria-label="Remove one electron"><span>−</span></button>
              <button className="reset-charge" type="button" onClick={() => setCharge(0)}>Reset</button>
            </div>
          </div>
          <div className="speed-control"><label htmlFor="orbit-speed">Orbit animation <strong>{speed.toFixed(1)}×</strong></label>
            <input id="orbit-speed" type="range" min="0.3" max="2.5" step="0.1" value={speed} onChange={event => setSpeed(Number(event.target.value))} />
          </div>
        </div>
        <p className="visual-note">Bohr's shell picture is a historical teaching model. Electron positions are schematic, not measured paths. Shell counts: {element.shellConfiguration.join(" · ") || "not reported"}.</p>
        {selectedShell !== null && <p className="selected-shell-note">Shell {["K", "L", "M", "N", "O", "P", "Q"][selectedShell - 1]} selected · Shells represent energy levels, not fixed circular tracks.</p>}
      </> : <>
        <div className="model-switch quantum-switch" role="group" aria-label="Quantum visualization">
          <button className={quantumView === "cloud" ? "active" : ""} type="button" onClick={() => setQuantumView("cloud")}>3D orbital cloud</button>
          <button className={quantumView === "wave" ? "active" : ""} type="button" onClick={() => setQuantumView("wave")}>De Broglie ring</button>
        </div>
        {quantumView === "cloud" ? <>
          <div className="orbital-canvas">
            <Canvas camera={{ position: [0, 0, 4.5], fov: 48 }} dpr={[1, 1.5]}>
              <QuantumScene element={element} orbitalType={orbitalType} />
            </Canvas>
            <span className="orbital-caption">{orbitalTypeLabel(orbitalType)}</span>
          </div>
          <div className="orbital-summary">
            <div><span>Outer orbital</span><strong>{outer?.label ?? "Not reported"}</strong></div>
            <div><span>Electrons in subshell</span><strong>{outer?.electrons ?? "—"}</strong></div>
            <div><span>Ground-state configuration</span><strong>{element.electronConfiguration ?? "Not reported"}</strong></div>
          </div>
          <p className="visual-note">The cloud is a qualitative probability-density illustration of the outer occupied subshell. Colour indicates wavefunction sign, not electric charge. Rotate by dragging.</p>
        </> : <DeBroglieWave element={element} level={waveLevel} setLevel={setWaveLevel} />}
        <div className="orbital-filling">
          <div className="orbital-filling-head"><span className="section-kicker">ORBITAL FILLING</span><span>Reported occupied subshells</span></div>
          <div className="subshell-list">
            {subshells.map((subshell, index) => {
              const capacity = subshell.type === "s" ? 2 : subshell.type === "p" ? 6 : subshell.type === "d" ? 10 : 14;
              const count = orbitalCount(subshell.type);
              return <div className="subshell-row" key={subshell.label + "-" + index}>
                <strong>{subshell.label}</strong>
                <div className="orbital-boxes">
                  {Array.from({ length: count }, (_, orbitalIndex) => {
                    const first = orbitalIndex * 2 < subshell.electrons;
                    const second = orbitalIndex * 2 + 1 < subshell.electrons;
                    return <span className="orbital-box" key={orbitalIndex}><i>{first ? "↑" : ""}</i><i>{second ? "↓" : ""}</i></span>;
                  })}
                </div>
                <small>{subshell.electrons}/{capacity}</small>
              </div>;
            })}
          </div>
          <p className="visual-note">The boxes follow the occupied subshells in the reference ground-state configuration. The 3D cloud is simplified; it is not a full multi-electron wavefunction calculation.</p>
        </div>
      </>}
    </section>
  );
}
