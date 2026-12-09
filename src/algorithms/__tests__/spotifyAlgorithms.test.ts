import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SpotifyTrack } from '../../types/spotify';
import { SPOTIFY_FEATURED_TRACKS } from '../../data/spotifyFeatured';
import {
  generateQuickSortFrames,
  runFullDatasetQuickSort,
  selectSpotifyQuickSortSample,
} from '../quickSort';
import {
  generateFullCatalogBinarySearchFrames,
  sortCatalogByTitle,
} from '../binarySearch';
import {
  applyHashDeleteSilent,
  applyHashInsertSilent,
  createEmptyHashTable,
  generateHashOperationFrames,
  polyHash,
} from '../hashTable';
import { buildSpotifyBstPreset, generateBstFrames } from '../bst';

const fullCatalogPath = path.join(process.cwd(), 'public', 'data', 'spotify_tracks.json');
const FULL_CATALOG: SpotifyTrack[] = JSON.parse(fs.readFileSync(fullCatalogPath, 'utf-8'));

describe('Spotify Dataset Integration (8,582 clean tracks)', () => {
  it('loads all 8,582 clean tracks from generated JSON', () => {
    expect(FULL_CATALOG.length).toBe(8582);
    expect(SPOTIFY_FEATURED_TRACKS.length).toBeGreaterThanOrEqual(20);
  });

  it('matches PSDA W12 poly_hash(s, b=31, m=101) exact slide outputs', () => {
    expect(polyHash('listen', 31, 101)).toBe(94);
    expect(polyHash('silent', 31, 101)).toBe(90);
    expect(polyHash('enlist', 31, 101)).toBe(18);
  });

  it('keeps Spotify track metadata in sync during Quick Sort swaps and sorts all 8,582 tracks', () => {
    const sample = selectSpotifyQuickSortSample(FULL_CATALOG, 'sp-chart-mix', 42, 10);
    const values = sample.map((t) => t.pop);
    const frames = generateQuickSortFrames(values, 'random', 42, sample, 'pop');
    const last = frames[frames.length - 1].state;

    expect(last.tracks).toBeDefined();
    for (let i = 0; i < last.values.length; i++) {
      expect(last.tracks![i].pop).toBe(last.values[i]);
      if (i > 0) expect(last.values[i]).toBeGreaterThanOrEqual(last.values[i - 1]);
    }

    const bench = runFullDatasetQuickSort(FULL_CATALOG, 'pop', 'random', 42);
    expect(bench.totalTracks).toBe(8582);
    expect(bench.topTracks[0].pop).toBe(99);
    expect(bench.bottomTracks[0].pop).toBe(0);
    expect(bench.comparisons).toBeGreaterThan(8582);
  });

  it('finds a real song across all 8,582 tracks with Binary Search in <= 14 steps', () => {
    const sorted = sortCatalogByTitle(FULL_CATALOG);
    const foundFrames = generateFullCatalogBinarySearchFrames(sorted, 'Golden');
    const lastFound = foundFrames[foundFrames.length - 1];
    expect(lastFound.state.result).toBe('found');
    expect(lastFound.state.midTrack?.name).toBe('Golden');
    expect(lastFound.telemetry.comparisons).toBeLessThanOrEqual(14);

    const missFrames = generateFullCatalogBinarySearchFrames(sorted, 'Quantum Symphony 99');
    const lastMiss = missFrames[missFrames.length - 1];
    expect(lastMiss.state.result).toBe('not_found');
    expect(lastMiss.telemetry.comparisons).toBeLessThanOrEqual(14);
  });

  it('handles Linear Probing insert, duplicate prevention, DEL tombstone search on Spotify titles', () => {
    const sample = SPOTIFY_FEATURED_TRACKS.slice(0, 8);
    let table = createEmptyHashTable();
    for (const t of sample) {
      table = applyHashInsertSilent(table, t.name, 'string', t);
    }

    // Duplicate insert rejected
    const dup = generateHashOperationFrames(table, 'insert', sample[0].name, 'string', sample[0]);
    expect(dup[dup.length - 1].state.outcome).toBe('duplicate');

    // Delete leaves DEL tombstone and subsequent tracks remain searchable
    table = applyHashDeleteSilent(table, sample[1].name, 'string');
    const searchLast = generateHashOperationFrames(
      table,
      'search',
      sample[7].name,
      'string',
      sample[7]
    );
    expect(searchLast[searchLast.length - 1].state.outcome).toBe('found');
  });

  it('produces ascending popularity order on Spotify BST Inorder traversal', () => {
    const root = buildSpotifyBstPreset('sp-balanced-9', SPOTIFY_FEATURED_TRACKS);
    const run = generateBstFrames(root, 'inorder');
    const last = run.frames[run.frames.length - 1].state;
    expect(last.visitedOrder.length).toBe(9);
    for (let i = 1; i < last.visitedOrder.length; i++) {
      expect(last.visitedOrder[i]).toBeGreaterThan(last.visitedOrder[i - 1]);
    }
    expect(last.visitedTracks.every((t) => t !== null)).toBe(true);
  });
});
