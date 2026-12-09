# AlgoTrace Studio — Interactive Python DSA Visualizer (Spotify Edition)

A Linear-inspired, interactive Data Structures & Algorithms (DSA) visualizer powered by **8,582 cleaned Spotify tracks** (`spotify_data clean.csv`) alongside classic PSDA numeric presets, built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion + Lucide Icons**.

## Core Modules
1. **Quick Sort (Lomuto Partition)** — Sort Spotify tracks by *Popularity*, *Artist Popularity*, or *Duration* with `Last Pivot` vs deterministic seeded `Random Pivot` (`mulberry32`), plus a live **Benchmark All 8,582 Tracks** runner.
2. **Binary Search** — Search across **all 8,582 sorted Spotify titles in ≤ 14 comparisons** with live `[lo..hi]` range narrowing and pointer cards, or switch to the 16-track / classic numeric block view.
3. **Hash Table (Linear Probing, `m = 11`)** — Hash real Spotify track titles with `poly_hash(title, b=31, m=11)` (Horner's rule), supporting `Insert`, `Search`, and `Delete` (`DEL` tombstones), wrap-around visualization, duplicate protection, and a live Load Factor (`α`) bar.
4. **Binary Search Tree (BST)** — Rank Spotify tracks in an overlap-free SVG BST supporting `Insert`, `Search`, and animated `Preorder`, `Inorder`, `Postorder`, and `Level-order` (with FIFO queue) traversals.

## Regenerating the Spotify Dataset
If `spotify_data clean.csv` is updated, regenerate the compact catalog JSON and inline featured tracks with:
```bash
node scripts/prepareSpotifyData.mjs
```

## Local Development & Testing
```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit test suite (23 tests)
npm run build    # TypeScript strict check + Vite production build
```

## Deploying to Vercel
`vercel.json` handles SPA rewrites and `.vercelignore` excludes raw `*.pdf` and `*.csv` files while deploying `public/data/spotify_tracks.json`.
```bash
npx vercel --prod
```
