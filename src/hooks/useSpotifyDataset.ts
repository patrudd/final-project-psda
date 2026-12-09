import { useEffect, useState } from 'react';
import {
  SPOTIFY_FEATURED_TRACKS,
  SPOTIFY_TOTAL_COUNT,
} from '../data/spotifyFeatured';
import type { SpotifyTrack } from '../types/spotify';

let cachedTracks: SpotifyTrack[] | null = null;
let inflightPromise: Promise<SpotifyTrack[]> | null = null;

async function fetchFullCatalog(): Promise<SpotifyTrack[]> {
  if (cachedTracks) return cachedTracks;
  if (!inflightPromise) {
    inflightPromise = fetch('/data/spotify_tracks.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SpotifyTrack[]>;
      })
      .then((data) => {
        cachedTracks = data;
        return data;
      })
      .catch((err) => {
        inflightPromise = null;
        throw err;
      });
  }
  return inflightPromise;
}

export interface SpotifyDatasetState {
  tracks: SpotifyTrack[];
  featured: SpotifyTrack[];
  isFullLoaded: boolean;
  totalCount: number;
  error: string | null;
}

export function useSpotifyDataset(enabled = true): SpotifyDatasetState {
  const [tracks, setTracks] = useState<SpotifyTrack[]>(
    () => cachedTracks ?? SPOTIFY_FEATURED_TRACKS
  );
  const [isFullLoaded, setIsFullLoaded] = useState<boolean>(cachedTracks !== null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || cachedTracks) return;
    let cancelled = false;
    fetchFullCatalog()
      .then((data) => {
        if (!cancelled) {
          setTracks(data);
          setIsFullLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Full catalog unavailable; using featured 32-track sample.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return {
    tracks,
    featured: SPOTIFY_FEATURED_TRACKS,
    isFullLoaded,
    totalCount: isFullLoaded ? tracks.length : SPOTIFY_TOTAL_COUNT,
    error,
  };
}
