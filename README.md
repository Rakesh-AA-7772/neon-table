# ATOMIC TABLE

A visual, progressive periodic-table explorer built with Next.js, TypeScript, Tailwind CSS, Framer Motion, and React Three Fiber.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production checks

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## What is included

- All 118 recognised elements in `src/data/elements.json`, ordered by atomic number.
- Responsive 18-group periodic-table layout with separated lanthanide and actinide rows.
- Three learning depths: Beginner, Student, and Quantum.
- Search, family and block filters, a temperature instrument, scientific-property heatmaps, and 2–3 element comparison.
- Element detail panels with a Bohr-shell model, a Three.js orbital-cloud view, and a De Broglie standing-wave teaching view.
- Light and dark appearance, reduced-motion support, keyboard-accessible controls, and mobile layouts.

## Scientific conventions

Element data is a structured educational reference, not a certified metrology database. Some entries—particularly synthetic or short-lived elements—have incomplete physical measurements. Missing values are stored as `null`; they are not inferred. Atomic radii, phase transition values, densities, and standard atomic weights can differ by definition, allotrope, isotope, pressure, temperature, or source. The interface labels the units and avoids heatmaps where data is unavailable.

The orbital cloud and Bohr shell views are explanatory visual models, not literal photographs or classical trajectories of electrons. The probability-density shapes are qualitative, and the Bohr view is a historical teaching model. Ion simulation is an electron-count demonstration; it does not calculate chemical stability or reaction energetics.

## Data attribution

The element reference data is derived from Bluegrams' Periodica.Data CSV dataset. Its source documentation references WebElements, the Royal Society of Chemistry, and English Wikipedia. The source dataset notes that it may be incomplete or contain inaccuracies. Attribution and the BSD 3-Clause license notice are preserved in [NOTICE.md](./NOTICE.md). Review source values before using them in formal laboratory, engineering, or clinical work.

## Project

Repository: https://github.com/Rakesh-AA-7772/neon-table
