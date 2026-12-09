import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CSV_PATH = path.join(ROOT, 'spotify_data clean.csv');
const OUT_JSON = path.join(ROOT, 'public', 'data', 'spotify_tracks.json');
const OUT_FEATURED = path.join(ROOT, 'src', 'data', 'spotifyFeatured.ts');

/**
 * RFC-4180 compliant CSV parser handling quoted fields, escaped quotes, and commas in quotes.
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"' && field.length === 0) {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const raw = fs.readFileSync(CSV_PATH, 'utf-8');
const parsed = parseCsv(raw);
const headers = parsed[0];
const idx = Object.fromEntries(headers.map((h, i) => [h.trim(), i]));

const tracks = [];
for (let r = 1; r < parsed.length; r++) {
  const cols = parsed[r];
  if (!cols || cols.length < headers.length) continue;

  const id = (cols[idx.track_id] || '').trim();
  const name = (cols[idx.track_name] || '').trim();
  const artist = (cols[idx.artist_name] || '').trim();
  const album = (cols[idx.album_name] || '').trim();
  if (!id || !name || !artist) continue;

  const pop = Math.max(0, Math.min(100, Math.round(Number(cols[idx.track_popularity]) || 0)));
  const artistPop = Math.max(
    0,
    Math.min(100, Math.round(Number(cols[idx.artist_popularity]) || 0))
  );
  const followers = Math.max(0, Math.round(Number(cols[idx.artist_followers]) || 0));
  const durMin = Number(cols[idx.track_duration_min]) || 0;
  const durSec = Math.max(1, Math.round(durMin * 60));
  const relDate = (cols[idx.album_release_date] || '').trim();
  const year = Number(relDate.slice(0, 4)) || 0;
  const rawGenres = (cols[idx.artist_genres] || '').trim();
  const genre =
    !rawGenres || rawGenres === 'N/A' || rawGenres === '[]'
      ? 'Unknown'
      : rawGenres.split(',')[0].trim();

  tracks.push({
    id,
    name,
    artist,
    album,
    pop,
    artistPop,
    followers,
    durSec,
    year,
    genre,
  });
}

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(OUT_JSON, JSON.stringify(tracks));

// Select 32 diverse featured tracks (distinct popularities & iconic artists) for 0ms instant studio startup
const sortedByPop = [...tracks].sort(
  (a, b) => b.pop - a.pop || b.followers - a.followers || a.name.localeCompare(b.name)
);

const featured = [];
const usedIds = new Set();
const targetPops = [
  99, 97, 95, 94, 92, 90, 88, 86, 84, 82, 80, 78, 76, 74, 72, 70,
  68, 65, 62, 58, 55, 51, 47, 43, 38, 34, 29, 24, 18, 12, 6, 2,
];

for (const tp of targetPops) {
  const match = sortedByPop.find(
    (t) => t.pop === tp && !usedIds.has(t.id) && t.name.length <= 36
  );
  if (match) {
    featured.push(match);
    usedIds.add(match.id);
  }
}

fs.mkdirSync(path.dirname(OUT_FEATURED), { recursive: true });
const featuredTs = `// Auto-generated from spotify_data clean.csv (${tracks.length} clean tracks)
import type { SpotifyTrack } from '../types/spotify';

export const SPOTIFY_TOTAL_COUNT = ${tracks.length};

export const SPOTIFY_FEATURED_TRACKS: SpotifyTrack[] = ${JSON.stringify(featured, null, 2)};
`;
fs.writeFileSync(OUT_FEATURED, featuredTs);

const jsonKb = (fs.statSync(OUT_JSON).size / 1024).toFixed(1);
console.log(`Generated ${tracks.length} clean Spotify tracks -> ${OUT_JSON} (${jsonKb} KB)`);
console.log(`Generated ${featured.length} featured tracks -> ${OUT_FEATURED}`);
