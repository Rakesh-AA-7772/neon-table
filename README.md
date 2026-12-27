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

## Included experience

- All 118 recognised elements, ordered by atomic number, with a responsive 18-group layout and separated lanthanide/actinide rows.
- Beginner, Student, and Deep Dive learning depths.
- Search plus family, block, phase-at-temperature, and real-world-use filters.
- Temperature explorer from 0 K to 6000 K; states update across the table as the slider moves.
- Heatmap overlays for atomic radius, electronegativity, first ionization energy, and density, with plain-language explanations.
- Side-by-side comparison for up to three elements.
- Element stories, use tags, shell structure, electron configuration, oxidation states, and physical-property panels.
- Interactive Bohr shell view with an electron-count ion demonstration, orbital cloud rendering with Three.js, a De Broglie standing-wave teaching view, and orbital filling boxes.
- Light/dark themes, mobile layouts, and reduced-motion styling.

## Scientific conventions and limits

This is an educational reference, not a certified metrology database. The included dataset is derived from Bluegrams' Periodica.Data CSV file. Its own documentation describes the source as potentially incomplete and not guaranteed to be fully accurate. Missing properties are stored as `null`, not guessed. Values can vary by definition, allotrope, isotope, pressure, temperature, or reference source; review them before formal scientific, engineering, or clinical use.

The temperature instrument compares the supplied melting and boiling points at the reference pressure and is approximate. When one or both transition points are absent, the interface reports an unknown or uses only the available transition. It does not model pressure-dependent phase diagrams.

The Bohr shell view is a historical teaching model. The orbital cloud is a qualitative probability-density illustration of the outer occupied subshell; it is not a numerical solution of a many-electron Schrödinger equation. The orbital-filling view displays occupied subshells from the supplied configuration. The De Broglie ring demonstrates the integer-wavelength condition as a teaching analogy. The ion simulator changes electron counts only; it does not calculate chemical stability or reaction energies.

The isotope explorer lets learners inspect proton/neutron arithmetic for a chosen mass number. It does not assert the stability or natural abundance of the selected isotope. The current source dataset does not include full per-element emission-line catalogs; the app therefore shows the hydrogen Balmer example only and does not invent spectra for other elements.

## Data attribution

The element reference data is derived from Bluegrams' Periodica.Data CSV dataset. Its source documentation references WebElements, the Royal Society of Chemistry, and English Wikipedia. Attribution and BSD 3-Clause license conditions are retained in [NOTICE.md](./NOTICE.md).

## Deployment

The project is a standard Next.js App Router application and can be deployed to Vercel or any compatible Node.js platform. Import this repository, use the default Next.js build settings, and set no environment variables for the current feature set.

Repository: https://github.com/Rakesh-AA-7772/neon-table
