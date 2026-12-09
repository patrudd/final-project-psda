import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Database,
  Dices,
  Hash as HashIcon,
  Menu,
  Play,
  Shuffle,
  SortAsc,
  Zap,
} from 'lucide-react';
import {
  MODULES,
  type BstOperation,
  type HashOperation,
  type HashSlot,
  type ModuleId,
  type PivotMode,
} from '../types/visualizer';
import {
  getTrackMetric,
  SORT_METRICS,
  type DataMode,
  type FullQuickSortBenchmark,
  type SortMetric,
  type SpotifyTrack,
} from '../types/spotify';
import { useSpotifyDataset } from '../hooks/useSpotifyDataset';
import {
  QUICK_SORT_CODE_LAST,
  QUICK_SORT_CODE_RANDOM,
  QUICK_SORT_PRESETS,
  SPOTIFY_QS_PRESETS,
  generateQuickSortFrames,
  runFullDatasetQuickSort,
  selectSpotifyQuickSortSample,
} from '../algorithms/quickSort';
import {
  BINARY_SEARCH_CATALOG_CODE,
  BINARY_SEARCH_CODE,
  BINARY_SEARCH_PRESETS,
  SPOTIFY_BS_PRESETS,
  generateBinarySearchFrames,
  generateFullCatalogBinarySearchFrames,
  selectSpotifyBinarySample,
  sortCatalogByTitle,
} from '../algorithms/binarySearch';
import {
  HASH_CODE_BY_OP,
  HASH_PRESETS,
  HASH_STRING_CODE_BY_OP,
  SPOTIFY_HASH_PRESETS,
  buildPresetHashTable,
  buildSpotifyHashPreset,
  generateHashOperationFrames,
} from '../algorithms/hashTable';
import {
  BST_CODE_BY_OP,
  BST_PRESETS,
  SPOTIFY_BST_PRESETS,
  buildBstFromValues,
  buildSpotifyBstPreset,
  generateBstFrames,
  type RawBstNode,
} from '../algorithms/bst';
import {
  isSortedAscending,
  parseIntegerList,
  parseSingleInteger,
} from '../utils/validation';
import { usePlayback } from '../hooks/usePlayback';
import { StudioSidebar } from '../components/studio/StudioSidebar';
import { PlaybackDock } from '../components/studio/PlaybackDock';
import { InspectorPanel } from '../components/studio/InspectorPanel';
import { TrackPicker } from '../components/studio/TrackPicker';
import { QuickSortCanvas } from '../components/studio/canvases/QuickSortCanvas';
import { BinarySearchCanvas } from '../components/studio/canvases/BinarySearchCanvas';
import { HashTableCanvas } from '../components/studio/canvases/HashTableCanvas';
import { BstCanvas } from '../components/studio/canvases/BstCanvas';

function isValidModuleId(val: string | undefined): val is ModuleId {
  return (
    val === 'quick-sort' ||
    val === 'binary-search' ||
    val === 'hash-table' ||
    val === 'bst'
  );
}

export function StudioPage() {
  const { moduleId } = useParams<{ moduleId?: string }>();
  const navigate = useNavigate();

  const activeModule: ModuleId = isValidModuleId(moduleId) ? moduleId : 'quick-sort';
  const moduleMeta = MODULES.find((m) => m.id === activeModule) ?? MODULES[0];

  const [dataMode, setDataMode] = useState<DataMode>('spotify');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [runNonce, setRunNonce] = useState(0);

  const spotify = useSpotifyDataset(dataMode === 'spotify');

  /* ==================== QUICK SORT STATE ==================== */
  // Classic
  const [qsPresetId, setQsPresetId] = useState('psda');
  const [qsValues, setQsValues] = useState<number[]>(QUICK_SORT_PRESETS[0].values);
  const [qsInput, setQsInput] = useState(QUICK_SORT_PRESETS[0].values.join(', '));
  const [qsError, setQsError] = useState<string | null>(null);
  // Shared pivot controls
  const [qsPivotMode, setQsPivotMode] = useState<PivotMode>('last');
  const [qsSeed, setQsSeed] = useState(42);
  // Spotify
  const [spQsPresetId, setSpQsPresetId] = useState('sp-chart-mix');
  const [spQsMetric, setSpQsMetric] = useState<SortMetric>('pop');
  const [spQsBenchmark, setSpQsBenchmark] = useState<FullQuickSortBenchmark | null>(null);

  const spQsTracks = useMemo(
    () => selectSpotifyQuickSortSample(spotify.tracks, spQsPresetId, qsSeed, 10),
    [spotify.tracks, spQsPresetId, qsSeed]
  );

  const qsFrames = useMemo(() => {
    if (dataMode === 'spotify') {
      const vals = spQsTracks.map((t) => getTrackMetric(t, spQsMetric));
      return generateQuickSortFrames(vals, qsPivotMode, qsSeed, spQsTracks, spQsMetric);
    }
    return generateQuickSortFrames(qsValues, qsPivotMode, qsSeed);
  }, [dataMode, spQsTracks, spQsMetric, qsValues, qsPivotMode, qsSeed]);

  /* ==================== BINARY SEARCH STATE ==================== */
  // Classic
  const [bsPresetId, setBsPresetId] = useState('psda-found');
  const [bsValues, setBsValues] = useState<number[]>(BINARY_SEARCH_PRESETS[0].values);
  const [bsTarget, setBsTarget] = useState<number>(BINARY_SEARCH_PRESETS[0].target);
  const [bsArrayInput, setBsArrayInput] = useState(BINARY_SEARCH_PRESETS[0].values.join(', '));
  const [bsTargetInput, setBsTargetInput] = useState(String(BINARY_SEARCH_PRESETS[0].target));
  const [bsError, setBsError] = useState<string | null>(null);
  const [bsUnsortedValues, setBsUnsortedValues] = useState<number[] | null>(null);
  // Spotify
  const [spBsPresetId, setSpBsPresetId] = useState('sp-catalog-found');
  const [spBsMode, setSpBsMode] = useState<'sample' | 'catalog'>('catalog');
  const [spBsTargetTitle, setSpBsTargetTitle] = useState('Golden');
  const [spBsTitleInput, setSpBsTitleInput] = useState('Golden');
  const [spBsTargetPop, setSpBsTargetPop] = useState(88);
  const [spBsPopInput, setSpBsPopInput] = useState('88');

  const sortedCatalogByTitle = useMemo(
    () => sortCatalogByTitle(spotify.tracks),
    [spotify.tracks]
  );

  const spBsSampleTracks = useMemo(
    () => selectSpotifyBinarySample(spotify.tracks, 16),
    [spotify.tracks]
  );

  const bsFrames = useMemo(() => {
    if (dataMode === 'spotify') {
      if (spBsMode === 'catalog') {
        return generateFullCatalogBinarySearchFrames(sortedCatalogByTitle, spBsTargetTitle);
      }
      const vals = spBsSampleTracks.map((t) => t.pop);
      return generateBinarySearchFrames(vals, spBsTargetPop, spBsSampleTracks);
    }
    return generateBinarySearchFrames(bsValues, bsTarget);
  }, [
    dataMode,
    spBsMode,
    sortedCatalogByTitle,
    spBsTargetTitle,
    spBsSampleTracks,
    spBsTargetPop,
    bsValues,
    bsTarget,
  ]);

  /* ==================== HASH TABLE STATE ==================== */
  // Classic
  const initialHashPreset = useMemo(() => buildPresetHashTable('psda-slide'), []);
  const [htPresetId, setHtPresetId] = useState('psda-slide');
  const [htBaseSlots, setHtBaseSlots] = useState<HashSlot[]>(initialHashPreset.slots);
  const [htOp, setHtOp] = useState<HashOperation>(initialHashPreset.demoOp);
  const [htKey, setHtKey] = useState<number>(initialHashPreset.demoKey);
  const [htKeyInput, setHtKeyInput] = useState<string>(String(initialHashPreset.demoKey));
  const [htError, setHtError] = useState<string | null>(null);
  // Spotify (poly_hash on track title)
  const initialSpHash = useMemo(
    () => buildSpotifyHashPreset('sp-hits-collision', spotify.featured),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [spHtPresetId, setSpHtPresetId] = useState('sp-hits-collision');
  const [spHtBaseSlots, setSpHtBaseSlots] = useState<HashSlot[]>(initialSpHash.slots);
  const [spHtOp, setSpHtOp] = useState<HashOperation>(initialSpHash.demoOp);
  const [spHtTitle, setSpHtTitle] = useState<string>(initialSpHash.demoTrack?.name ?? 'Golden');
  const [spHtTrack, setSpHtTrack] = useState<SpotifyTrack | null>(initialSpHash.demoTrack);
  const [spHtInput, setSpHtInput] = useState<string>(initialSpHash.demoTrack?.name ?? 'Golden');

  const htFrames = useMemo(() => {
    if (dataMode === 'spotify') {
      return generateHashOperationFrames(spHtBaseSlots, spHtOp, spHtTitle, 'string', spHtTrack);
    }
    return generateHashOperationFrames(htBaseSlots, htOp, htKey, 'number');
  }, [dataMode, spHtBaseSlots, spHtOp, spHtTitle, spHtTrack, htBaseSlots, htOp, htKey]);

  /* ==================== BST STATE ==================== */
  // Classic
  const [bstPresetId, setBstPresetId] = useState('psda-slide');
  const [bstRoot, setBstRoot] = useState<RawBstNode | null>(() =>
    buildBstFromValues(BST_PRESETS[0].values)
  );
  const [bstOp, setBstOp] = useState<BstOperation>('inorder');
  const [bstTargetKey, setBstTargetKey] = useState<number | null>(null);
  const [bstKeyInput, setBstKeyInput] = useState('5');
  const [bstError, setBstError] = useState<string | null>(null);
  // Spotify
  const [spBstPresetId, setSpBstPresetId] = useState('sp-balanced-9');
  const [spBstRoot, setSpBstRoot] = useState<RawBstNode | null>(() =>
    buildSpotifyBstPreset('sp-balanced-9', spotify.featured)
  );
  const [spBstOp, setSpBstOp] = useState<BstOperation>('inorder');
  const [spBstTargetKey, setSpBstTargetKey] = useState<number | null>(null);
  const [spBstTargetTrack, setSpBstTargetTrack] = useState<SpotifyTrack | null>(null);
  const [spBstPickerText, setSpBstPickerText] = useState('');
  const [spBstPickedTrack, setSpBstPickedTrack] = useState<SpotifyTrack | null>(
    () => spotify.featured[1] ?? null
  );

  const bstRun = useMemo(() => {
    if (dataMode === 'spotify') {
      return generateBstFrames(spBstRoot, spBstOp, spBstTargetKey, spBstTargetTrack);
    }
    return generateBstFrames(bstRoot, bstOp, bstTargetKey);
  }, [
    dataMode,
    spBstRoot,
    spBstOp,
    spBstTargetKey,
    spBstTargetTrack,
    bstRoot,
    bstOp,
    bstTargetKey,
  ]);

  /* ==================== ACTIVE FRAMES & PLAYBACK ==================== */
  const activeFramesCount =
    activeModule === 'quick-sort'
      ? qsFrames.length
      : activeModule === 'binary-search'
        ? bsFrames.length
        : activeModule === 'hash-table'
          ? htFrames.length
          : bstRun.frames.length;

  const resetKey = `${dataMode}:${activeModule}:${runNonce}:${qsPivotMode}:${qsSeed}:${spQsMetric}:${spBsMode}:${spBsTargetTitle}:${bsTarget}:${htOp}:${htKey}:${spHtOp}:${spHtTitle}:${bstOp}:${spBstOp}:${bstTargetKey ?? 'n'}:${spBstTargetKey ?? 'n'}`;

  const playback = usePlayback({
    totalFrames: activeFramesCount,
    resetKey,
    baseIntervalMs: activeModule === 'quick-sort' ? 520 : 760,
    enableKeyboardShortcuts: true,
  });

  useEffect(() => {
    playback.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModule, dataMode]);

  const currentFrame =
    activeModule === 'quick-sort'
      ? qsFrames[Math.min(playback.frameIndex, qsFrames.length - 1)]
      : activeModule === 'binary-search'
        ? bsFrames[Math.min(playback.frameIndex, bsFrames.length - 1)]
        : activeModule === 'hash-table'
          ? htFrames[Math.min(playback.frameIndex, htFrames.length - 1)]
          : bstRun.frames[Math.min(playback.frameIndex, bstRun.frames.length - 1)];

  const activeCodeLines =
    activeModule === 'quick-sort'
      ? qsPivotMode === 'random'
        ? QUICK_SORT_CODE_RANDOM
        : QUICK_SORT_CODE_LAST
      : activeModule === 'binary-search'
        ? dataMode === 'spotify' && spBsMode === 'catalog'
          ? BINARY_SEARCH_CATALOG_CODE
          : BINARY_SEARCH_CODE
        : activeModule === 'hash-table'
          ? dataMode === 'spotify'
            ? HASH_STRING_CODE_BY_OP[spHtOp]
            : HASH_CODE_BY_OP[htOp]
          : BST_CODE_BY_OP[dataMode === 'spotify' ? spBstOp : bstOp];

  const activeCodeTitle =
    activeModule === 'quick-sort'
      ? 'quick_sort.py'
      : activeModule === 'binary-search'
        ? dataMode === 'spotify' && spBsMode === 'catalog'
          ? 'binary_search_catalog.py'
          : 'binary_search.py'
        : activeModule === 'hash-table'
          ? dataMode === 'spotify'
            ? `poly_hash_${spHtOp}.py`
            : `linear_probing_${htOp}.py`
          : `bst_${dataMode === 'spotify' ? spBstOp : bstOp}.py`;

  /* ==================== PRESETS ==================== */
  const sidebarPresets =
    dataMode === 'spotify'
      ? activeModule === 'quick-sort'
        ? SPOTIFY_QS_PRESETS
        : activeModule === 'binary-search'
          ? SPOTIFY_BS_PRESETS.map((p) => ({ id: p.id, label: p.label }))
          : activeModule === 'hash-table'
            ? SPOTIFY_HASH_PRESETS
            : SPOTIFY_BST_PRESETS
      : activeModule === 'quick-sort'
        ? QUICK_SORT_PRESETS.map((p) => ({ id: p.id, label: p.label }))
        : activeModule === 'binary-search'
          ? BINARY_SEARCH_PRESETS.map((p) => ({ id: p.id, label: p.label }))
          : activeModule === 'hash-table'
            ? HASH_PRESETS
            : BST_PRESETS.map((p) => ({ id: p.id, label: p.label }));

  const activePresetId =
    dataMode === 'spotify'
      ? activeModule === 'quick-sort'
        ? spQsPresetId
        : activeModule === 'binary-search'
          ? spBsPresetId
          : activeModule === 'hash-table'
            ? spHtPresetId
            : spBstPresetId
      : activeModule === 'quick-sort'
        ? qsPresetId
        : activeModule === 'binary-search'
          ? bsPresetId
          : activeModule === 'hash-table'
            ? htPresetId
            : bstPresetId;

  const handleSelectPreset = (presetId: string) => {
    if (dataMode === 'spotify') {
      if (activeModule === 'quick-sort') {
        setSpQsPresetId(presetId);
        if (presetId === 'sp-random') {
          setQsSeed((s) => ((s * 31 + 17) % 997) + 1);
        }
      } else if (activeModule === 'binary-search') {
        const p = SPOTIFY_BS_PRESETS.find((x) => x.id === presetId);
        if (!p) return;
        setSpBsPresetId(p.id);
        setSpBsMode(p.mode);
        if (p.mode === 'catalog' && p.targetTitle) {
          setSpBsTargetTitle(p.targetTitle);
          setSpBsTitleInput(p.targetTitle);
        } else if (p.mode === 'sample' && p.targetPop !== undefined) {
          setSpBsTargetPop(p.targetPop);
          setSpBsPopInput(String(p.targetPop));
        }
      } else if (activeModule === 'hash-table') {
        const built = buildSpotifyHashPreset(presetId, spotify.featured);
        setSpHtPresetId(presetId);
        setSpHtBaseSlots(built.slots);
        setSpHtOp(built.demoOp);
        setSpHtTitle(built.demoTrack?.name ?? 'Golden');
        setSpHtTrack(built.demoTrack);
        setSpHtInput(built.demoTrack?.name ?? '');
        setHtError(null);
      } else {
        setSpBstPresetId(presetId);
        setSpBstRoot(buildSpotifyBstPreset(presetId, spotify.featured));
        setSpBstOp('inorder');
        setSpBstTargetKey(null);
        setSpBstTargetTrack(null);
        setBstError(null);
      }
      setRunNonce((n) => n + 1);
      return;
    }

    // Classic mode
    if (activeModule === 'quick-sort') {
      const p = QUICK_SORT_PRESETS.find((x) => x.id === presetId);
      if (!p) return;
      setQsPresetId(p.id);
      setQsValues(p.values);
      setQsInput(p.values.join(', '));
      setQsError(null);
    } else if (activeModule === 'binary-search') {
      const p = BINARY_SEARCH_PRESETS.find((x) => x.id === presetId);
      if (!p) return;
      setBsPresetId(p.id);
      setBsValues(p.values);
      setBsTarget(p.target);
      setBsArrayInput(p.values.join(', '));
      setBsTargetInput(String(p.target));
      setBsError(null);
      setBsUnsortedValues(null);
    } else if (activeModule === 'hash-table') {
      const built = buildPresetHashTable(presetId);
      setHtPresetId(presetId);
      setHtBaseSlots(built.slots);
      setHtOp(built.demoOp);
      setHtKey(built.demoKey);
      setHtKeyInput(String(built.demoKey));
      setHtError(null);
    } else {
      const p = BST_PRESETS.find((x) => x.id === presetId);
      if (!p) return;
      setBstPresetId(p.id);
      setBstRoot(buildBstFromValues(p.values));
      setBstOp('inorder');
      setBstTargetKey(null);
      setBstError(null);
    }
    setRunNonce((n) => n + 1);
  };

  /* ==================== HANDLERS ==================== */
  const handleRunFullQuickSortBenchmark = () => {
    const result = runFullDatasetQuickSort(
      spotify.tracks,
      spQsMetric,
      qsPivotMode,
      qsSeed
    );
    setSpQsBenchmark(result);
  };

  const handleApplyQuickSortClassic = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseIntegerList(qsInput, { minLen: 4, maxLen: 16, minVal: -999, maxVal: 999 });
    if (!res.ok) {
      setQsError(res.error);
      return;
    }
    setQsError(null);
    setQsPresetId('custom');
    setQsValues(res.values);
    setRunNonce((n) => n + 1);
  };

  const handleApplyBinarySearchClassic = (e: React.FormEvent) => {
    e.preventDefault();
    const arrRes = parseIntegerList(bsArrayInput, { minLen: 4, maxLen: 16, minVal: -999, maxVal: 999 });
    if (!arrRes.ok) {
      setBsError(arrRes.error);
      setBsUnsortedValues(null);
      return;
    }
    const keyRes = parseSingleInteger(bsTargetInput, -999, 999);
    if (!keyRes.ok) {
      setBsError(keyRes.error);
      setBsUnsortedValues(null);
      return;
    }
    if (!isSortedAscending(arrRes.values)) {
      setBsError('Binary Search requires an ascending sorted array.');
      setBsUnsortedValues(arrRes.values);
      return;
    }
    setBsError(null);
    setBsUnsortedValues(null);
    setBsPresetId('custom');
    setBsValues(arrRes.values);
    setBsTarget(keyRes.value);
    setRunNonce((n) => n + 1);
  };

  const handleAutoSortBinarySearch = () => {
    if (!bsUnsortedValues) return;
    const sorted = [...bsUnsortedValues].sort((a, b) => a - b);
    const keyRes = parseSingleInteger(bsTargetInput, -999, 999);
    setBsValues(sorted);
    setBsArrayInput(sorted.join(', '));
    if (keyRes.ok) setBsTarget(keyRes.value);
    setBsError(null);
    setBsUnsortedValues(null);
    setBsPresetId('custom');
    setRunNonce((n) => n + 1);
  };

  const handleSearchSpotifyCatalog = (titleOverride?: string) => {
    const q = (titleOverride ?? spBsTitleInput).trim();
    if (!q) {
      setBsError('Enter a song title to search in the catalog.');
      return;
    }
    setBsError(null);
    setSpBsMode('catalog');
    setSpBsTargetTitle(q);
    setSpBsPresetId('custom');
    setRunNonce((n) => n + 1);
  };

  const handleSearchSpotifySamplePop = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSingleInteger(spBsPopInput, 0, 100);
    if (!parsed.ok) {
      setBsError('Enter a popularity score between 0 and 100.');
      return;
    }
    setBsError(null);
    setSpBsMode('sample');
    setSpBsTargetPop(parsed.value);
    setSpBsPresetId('custom');
    setRunNonce((n) => n + 1);
  };

  const handleRunHashClassic = (op: HashOperation) => {
    const parsed = parseSingleInteger(htKeyInput, 0, 999);
    if (!parsed.ok) {
      setHtError('Enter an integer key between 0 and 999.');
      return;
    }
    setHtError(null);
    setHtBaseSlots(htFrames[htFrames.length - 1].state.slots);
    setHtOp(op);
    setHtKey(parsed.value);
    setHtPresetId('custom');
    setRunNonce((n) => n + 1);
  };

  const handleRunHashSpotify = (op: HashOperation) => {
    const title = spHtInput.trim();
    if (!title) {
      setHtError('Pick a Spotify track or type a song title.');
      return;
    }
    setHtError(null);
    const matched =
      spHtTrack && spHtTrack.name.toLowerCase() === title.toLowerCase()
        ? spHtTrack
        : spotify.tracks.find((t) => t.name.toLowerCase() === title.toLowerCase()) ?? null;
    setSpHtBaseSlots(htFrames[htFrames.length - 1].state.slots);
    setSpHtOp(op);
    setSpHtTitle(matched ? matched.name : title);
    setSpHtTrack(matched);
    setSpHtPresetId('custom');
    setRunNonce((n) => n + 1);
  };

  const handleRunBstClassicKeyOp = (op: 'insert' | 'search') => {
    const parsed = parseSingleInteger(bstKeyInput, -999, 999);
    if (!parsed.ok) {
      setBstError('Enter an integer key between -999 and 999.');
      return;
    }
    setBstError(null);
    setBstRoot(bstRun.nextRoot);
    setBstOp(op);
    setBstTargetKey(parsed.value);
    setRunNonce((n) => n + 1);
  };

  const handleRunBstSpotifyKeyOp = (op: 'insert' | 'search') => {
    let track = spBstPickedTrack;
    let key: number | null = track ? track.pop : null;

    // Also allow typing a direct popularity integer in the picker box
    if (!track || (spBstPickerText.trim() && spBstPickerText.trim() !== track.name)) {
      const asInt = parseSingleInteger(spBstPickerText, 0, 100);
      if (asInt.ok) {
        key = asInt.value;
        track = spotify.tracks.find((t) => t.pop === asInt.value) ?? null;
      } else {
        const found = spotify.tracks.find(
          (t) => t.name.toLowerCase() === spBstPickerText.trim().toLowerCase()
        );
        if (found) {
          track = found;
          key = found.pop;
        }
      }
    }

    if (key === null) {
      setBstError('Select a Spotify track from the picker or type a popularity score (0–100).');
      return;
    }
    setBstError(null);
    setSpBstRoot(bstRun.nextRoot);
    setSpBstOp(op);
    setSpBstTargetKey(key);
    setSpBstTargetTrack(track);
    setRunNonce((n) => n + 1);
  };

  const handleRunBstTraversal = (
    op: 'preorder' | 'inorder' | 'postorder' | 'levelorder'
  ) => {
    setBstError(null);
    if (dataMode === 'spotify') {
      setSpBstRoot(bstRun.nextRoot);
      setSpBstOp(op);
      setSpBstTargetKey(null);
      setSpBstTargetTrack(null);
    } else {
      setBstRoot(bstRun.nextRoot);
      setBstOp(op);
      setBstTargetKey(null);
    }
    setRunNonce((n) => n + 1);
  };

  const activeBstOp = dataMode === 'spotify' ? spBstOp : bstOp;

  return (
    <div className="flex min-h-screen flex-col bg-[#08090A] text-[#F7F8F8] lg:h-screen lg:overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Zone 1: Compact Left Sidebar */}
        <StudioSidebar
          activeModule={activeModule}
          onSelectModule={(id) => navigate(`/studio/${id}`)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          presets={sidebarPresets}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Zone 2 + Zone 3 Container */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Zone 2: Center Interactive Canvas (~65%) */}
          <main className="flex min-h-0 flex-1 flex-col bg-[#08090A]">
            {/* Top Bar */}
            <header className="border-b border-white/[0.08] bg-[#0B0C0E]/90 px-4 py-3">
              {/* Row 1: Title + Data Source Switcher + Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/[0.10] bg-[#14161B] text-[#8A8F98] hover:text-[#F7F8F8] md:hidden"
                    aria-label="Open module menu"
                  >
                    <Menu className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <h1 className="text-[15px] font-semibold text-[#F7F8F8]">
                      {moduleMeta.name}
                    </h1>
                    <span className="rounded border border-white/[0.10] bg-[#14161B] px-1.5 py-0.5 font-mono text-[10px] text-[#8A8F98]">
                      {moduleMeta.weekTag}
                    </span>
                  </div>

                  {/* Data Mode Switcher: Spotify Dataset vs Classic Numbers */}
                  <div
                    role="group"
                    aria-label="Dataset source"
                    className="inline-flex items-center rounded-md border border-white/[0.10] bg-[#14161B] p-0.5 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => setDataMode('spotify')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
                        dataMode === 'spotify'
                          ? 'bg-[#10B981]/20 text-[#34D399] ring-1 ring-[#10B981]/40'
                          : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                      }`}
                    >
                      <Database className="h-3 w-3 shrink-0" />
                      <span>
                        Spotify ({spotify.totalCount.toLocaleString()})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDataMode('classic')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
                        dataMode === 'classic'
                          ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                          : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                      }`}
                    >
                      <HashIcon className="h-3 w-3 shrink-0" />
                      <span>Classic</span>
                    </button>
                  </div>
                </div>

                {/* Preset chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {sidebarPresets.map((p) => {
                    const active = p.id === activePresetId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPreset(p.id)}
                        className={`cursor-pointer whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[#5E6AD2]/50 bg-[#5E6AD2]/15 text-[#F7F8F8]'
                            : 'border-white/[0.08] bg-[#14161B] text-[#8A8F98] hover:border-white/[0.16] hover:text-[#F7F8F8]'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Module-Specific Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {/* ---------- QUICK SORT CONTROLS ---------- */}
                {activeModule === 'quick-sort' && dataMode === 'spotify' && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <label htmlFor="sp-qs-metric" className="font-mono text-[11px] text-[#8A8F98]">
                        Sort by:
                      </label>
                      <select
                        id="sp-qs-metric"
                        value={spQsMetric}
                        onChange={(e) => {
                          setSpQsMetric(e.target.value as SortMetric);
                          setSpQsBenchmark(null);
                          setRunNonce((n) => n + 1);
                        }}
                        className="h-8 cursor-pointer rounded-md border border-white/[0.10] bg-[#14161B] px-2 text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                      >
                        {SORT_METRICS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="inline-flex items-center rounded-md border border-white/[0.10] bg-[#14161B] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setQsPivotMode('last')}
                        className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors ${
                          qsPivotMode === 'last'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        Last Pivot
                      </button>
                      <button
                        type="button"
                        onClick={() => setQsPivotMode('random')}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
                          qsPivotMode === 'random'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        <Shuffle className="h-3 w-3" />
                        Random Pivot
                      </button>
                    </div>

                    {qsPivotMode === 'random' && (
                      <button
                        type="button"
                        onClick={() => setQsSeed((s) => ((s * 31 + 17) % 997) + 1)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[11px] text-[#8A8F98] hover:border-white/[0.18] hover:text-[#F7F8F8]"
                      >
                        <Dices className="h-3.5 w-3.5 text-[#8B95F2]" />
                        seed:{qsSeed}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleRunFullQuickSortBenchmark}
                      disabled={!spotify.isFullLoaded}
                      className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#10B981]/40 bg-[#10B981]/15 px-3 text-[12px] font-medium text-[#34D399] transition-colors hover:bg-[#10B981]/25 disabled:cursor-wait disabled:opacity-50"
                    >
                      <Zap className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {spotify.isFullLoaded
                          ? `Benchmark All ${spotify.tracks.length.toLocaleString()} Tracks`
                          : 'Loading catalog…'}
                      </span>
                    </button>
                  </>
                )}

                {activeModule === 'quick-sort' && dataMode === 'classic' && (
                  <>
                    <form
                      onSubmit={handleApplyQuickSortClassic}
                      className="flex flex-1 flex-wrap items-center gap-2"
                    >
                      <label htmlFor="qs-input" className="font-mono text-[11px] text-[#8A8F98]">
                        Array:
                      </label>
                      <input
                        id="qs-input"
                        type="text"
                        value={qsInput}
                        onChange={(e) => setQsInput(e.target.value)}
                        placeholder="e.g. 7, 2, 1, 8, 6, 3, 5, 4"
                        className="h-8 min-w-[200px] flex-1 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] placeholder:text-[#7A7F88] focus:border-[#5E6AD2]"
                      />
                      <button
                        type="submit"
                        className="h-8 cursor-pointer rounded-md border border-white/[0.12] bg-[#14161B] px-3 text-[12px] font-medium text-[#F7F8F8] hover:border-white/[0.20] hover:bg-[#191C22]"
                      >
                        Apply
                      </button>
                    </form>

                    <div className="inline-flex items-center rounded-md border border-white/[0.10] bg-[#14161B] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setQsPivotMode('last')}
                        className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors ${
                          qsPivotMode === 'last'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        Last Pivot
                      </button>
                      <button
                        type="button"
                        onClick={() => setQsPivotMode('random')}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
                          qsPivotMode === 'random'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        <Shuffle className="h-3 w-3" />
                        Random Pivot
                      </button>
                    </div>

                    {qsPivotMode === 'random' && (
                      <button
                        type="button"
                        onClick={() => setQsSeed((s) => ((s * 31 + 17) % 997) + 1)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[11px] text-[#8A8F98] hover:border-white/[0.18] hover:text-[#F7F8F8]"
                      >
                        <Dices className="h-3.5 w-3.5 text-[#8B95F2]" />
                        seed:{qsSeed}
                      </button>
                    )}
                  </>
                )}

                {/* ---------- BINARY SEARCH CONTROLS ---------- */}
                {activeModule === 'binary-search' && dataMode === 'spotify' && (
                  <>
                    <div className="inline-flex items-center rounded-md border border-white/[0.10] bg-[#14161B] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setSpBsMode('catalog')}
                        className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors ${
                          spBsMode === 'catalog'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        All {spotify.totalCount.toLocaleString()} Tracks
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpBsMode('sample')}
                        className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors ${
                          spBsMode === 'sample'
                            ? 'bg-[#5E6AD2] text-[#F7F8F8]'
                            : 'text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        16-Track Blocks
                      </button>
                    </div>

                    {spBsMode === 'catalog' ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <TrackPicker
                          id="sp-bs-picker"
                          label="Song:"
                          catalog={spotify.tracks}
                          value={spBsTitleInput}
                          onChangeText={setSpBsTitleInput}
                          onSelectTrack={(track) => {
                            setSpBsTitleInput(track.name);
                            handleSearchSpotifyCatalog(track.name);
                          }}
                          placeholder="Pick or type any track title..."
                        />
                        <button
                          type="button"
                          onClick={() => handleSearchSpotifyCatalog()}
                          className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                        >
                          Search Catalog
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSearchSpotifySamplePop}
                        className="flex items-center gap-2"
                      >
                        <label htmlFor="sp-bs-pop" className="font-mono text-[11px] text-[#8A8F98]">
                          Target Popularity (0–100):
                        </label>
                        <input
                          id="sp-bs-pop"
                          type="text"
                          value={spBsPopInput}
                          onChange={(e) => setSpBsPopInput(e.target.value)}
                          className="h-8 w-20 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                        />
                        <button
                          type="submit"
                          className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                        >
                          Search
                        </button>
                      </form>
                    )}
                  </>
                )}

                {activeModule === 'binary-search' && dataMode === 'classic' && (
                  <form
                    onSubmit={handleApplyBinarySearchClassic}
                    className="flex w-full flex-wrap items-center gap-2"
                  >
                    <label htmlFor="bs-array" className="font-mono text-[11px] text-[#8A8F98]">
                      Sorted:
                    </label>
                    <input
                      id="bs-array"
                      type="text"
                      value={bsArrayInput}
                      onChange={(e) => setBsArrayInput(e.target.value)}
                      placeholder="Sorted integers: 3, 8, 12, ..."
                      className="h-8 min-w-[200px] flex-1 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                    />
                    <div className="flex items-center gap-1.5">
                      <label htmlFor="bs-target" className="font-mono text-[11px] text-[#8A8F98]">
                        Key:
                      </label>
                      <input
                        id="bs-target"
                        type="text"
                        value={bsTargetInput}
                        onChange={(e) => setBsTargetInput(e.target.value)}
                        className="h-8 w-20 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                    >
                      Search
                    </button>
                  </form>
                )}

                {/* ---------- HASH TABLE CONTROLS ---------- */}
                {activeModule === 'hash-table' && dataMode === 'spotify' && (
                  <div className="flex w-full flex-wrap items-center gap-2">
                    <TrackPicker
                      id="sp-ht-picker"
                      label="Track:"
                      catalog={spotify.tracks}
                      value={spHtInput}
                      onChangeText={(txt) => {
                        setSpHtInput(txt);
                        if (spHtTrack && spHtTrack.name !== txt) setSpHtTrack(null);
                      }}
                      onSelectTrack={(track) => {
                        setSpHtInput(track.name);
                        setSpHtTrack(track);
                      }}
                      placeholder="Pick a song to hash (poly_hash)..."
                    />
                    <button
                      type="button"
                      onClick={() => handleRunHashSpotify('insert')}
                      className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunHashSpotify('search')}
                      className="h-8 cursor-pointer rounded-md border border-white/[0.12] bg-[#14161B] px-3 text-[12px] font-medium text-[#F7F8F8] hover:border-white/[0.20]"
                    >
                      Search
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunHashSpotify('delete')}
                      className="h-8 cursor-pointer rounded-md border border-[#F43F5E]/35 bg-[#F43F5E]/10 px-3 text-[12px] font-medium text-[#FB7185] hover:bg-[#F43F5E]/20"
                    >
                      Delete (DEL)
                    </button>
                  </div>
                )}

                {activeModule === 'hash-table' && dataMode === 'classic' && (
                  <div className="flex w-full flex-wrap items-center gap-2">
                    <label htmlFor="ht-key" className="font-mono text-[11px] text-[#8A8F98]">
                      Key (0–999):
                    </label>
                    <input
                      id="ht-key"
                      type="text"
                      value={htKeyInput}
                      onChange={(e) => setHtKeyInput(e.target.value)}
                      className="h-8 w-24 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRunHashClassic('insert')}
                      className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunHashClassic('search')}
                      className="h-8 cursor-pointer rounded-md border border-white/[0.12] bg-[#14161B] px-3 text-[12px] font-medium text-[#F7F8F8] hover:border-white/[0.20]"
                    >
                      Search
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRunHashClassic('delete')}
                      className="h-8 cursor-pointer rounded-md border border-[#F43F5E]/35 bg-[#F43F5E]/10 px-3 text-[12px] font-medium text-[#FB7185] hover:bg-[#F43F5E]/20"
                    >
                      Delete (DEL)
                    </button>
                  </div>
                )}

                {/* ---------- BST CONTROLS ---------- */}
                {activeModule === 'bst' && (
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    {dataMode === 'spotify' ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <TrackPicker
                          id="sp-bst-picker"
                          label="Song / Pop:"
                          catalog={spotify.tracks}
                          value={spBstPickerText}
                          onChangeText={setSpBstPickerText}
                          onSelectTrack={(track) => {
                            setSpBstPickedTrack(track);
                            setSpBstPickerText(track.name);
                          }}
                          placeholder="Pick song or type pop (0–100)..."
                        />
                        <button
                          type="button"
                          onClick={() => handleRunBstSpotifyKeyOp('insert')}
                          className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-2.5 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                        >
                          Insert
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRunBstSpotifyKeyOp('search')}
                          className="h-8 cursor-pointer rounded-md border border-white/[0.12] bg-[#14161B] px-2.5 text-[12px] font-medium text-[#F7F8F8] hover:border-white/[0.20]"
                        >
                          Search
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <label htmlFor="bst-key" className="font-mono text-[11px] text-[#8A8F98]">
                          Key:
                        </label>
                        <input
                          id="bst-key"
                          type="text"
                          value={bstKeyInput}
                          onChange={(e) => setBstKeyInput(e.target.value)}
                          className="h-8 w-20 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 font-mono text-[12px] text-[#F7F8F8] focus:border-[#5E6AD2]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRunBstClassicKeyOp('insert')}
                          className="h-8 cursor-pointer rounded-md bg-[#5E6AD2] px-2.5 text-[12px] font-medium text-[#F7F8F8] hover:bg-[#6C78E0]"
                        >
                          Insert
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRunBstClassicKeyOp('search')}
                          className="h-8 cursor-pointer rounded-md border border-white/[0.12] bg-[#14161B] px-2.5 text-[12px] font-medium text-[#F7F8F8] hover:border-white/[0.20]"
                        >
                          Search
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1">
                      {(['preorder', 'inorder', 'postorder', 'levelorder'] as const).map(
                        (tr) => (
                          <button
                            key={tr}
                            type="button"
                            onClick={() => handleRunBstTraversal(tr)}
                            className={`inline-flex h-7 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border px-2 font-mono text-[11px] font-medium transition-colors ${
                              activeBstOp === tr
                                ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#34D399]'
                                : 'border-white/[0.08] bg-[#14161B] text-[#8A8F98] hover:border-white/[0.16] hover:text-[#F7F8F8]'
                            }`}
                          >
                            <Play className="h-2.5 w-2.5 shrink-0" />
                            {tr === 'levelorder'
                              ? 'Level-order'
                              : tr[0].toUpperCase() + tr.slice(1)}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Validation Alerts */}
              {activeModule === 'quick-sort' && qsError && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#FB7185]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {qsError}
                </p>
              )}
              {activeModule === 'binary-search' && bsError && (
                <div
                  role="alert"
                  className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-[#FB7185]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {bsError}
                  </span>
                  {bsUnsortedValues && (
                    <button
                      type="button"
                      onClick={handleAutoSortBinarySearch}
                      className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#5E6AD2]/50 bg-[#5E6AD2]/20 px-2 py-0.5 font-mono text-[11px] font-medium text-[#F7F8F8] hover:bg-[#5E6AD2]/30"
                    >
                      <SortAsc className="h-3 w-3" />
                      Auto-sort ascending
                    </button>
                  )}
                </div>
              )}
              {activeModule === 'hash-table' && htError && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#FB7185]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {htError}
                </p>
              )}
              {activeModule === 'bst' && bstError && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] text-[#FB7185]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {bstError}
                </p>
              )}
            </header>

            {/* Visualization Stage */}
            <section
              aria-label={`${moduleMeta.name} Visualization Canvas`}
              className="relative flex min-h-[340px] flex-1 flex-col justify-between overflow-y-auto px-4 pt-4 pb-4 sm:px-6"
            >
              <div className="surface-card flex flex-1 flex-col rounded-xl p-4 sm:p-5">
                {activeModule === 'quick-sort' && (
                  <QuickSortCanvas
                    state={qsFrames[Math.min(playback.frameIndex, qsFrames.length - 1)].state}
                    benchmark={dataMode === 'spotify' ? spQsBenchmark : null}
                  />
                )}
                {activeModule === 'binary-search' && (
                  <BinarySearchCanvas
                    state={bsFrames[Math.min(playback.frameIndex, bsFrames.length - 1)].state}
                  />
                )}
                {activeModule === 'hash-table' && (
                  <HashTableCanvas
                    state={htFrames[Math.min(playback.frameIndex, htFrames.length - 1)].state}
                  />
                )}
                {activeModule === 'bst' && (
                  <BstCanvas
                    state={
                      bstRun.frames[Math.min(playback.frameIndex, bstRun.frames.length - 1)].state
                    }
                  />
                )}
              </div>

              {/* Floating Bottom Playback Dock */}
              <div className="mt-4 flex justify-center">
                <PlaybackDock playback={playback} />
              </div>
            </section>
          </main>

          {/* Zone 3: Right Inspector Panel (~35%) */}
          <InspectorPanel
            telemetry={currentFrame.telemetry}
            codeLines={activeCodeLines}
            activeCodeLine={currentFrame.activeCodeLine}
            codeTitle={activeCodeTitle}
            narration={currentFrame.narration}
            phase={currentFrame.phase}
          />
        </div>
      </div>
    </div>
  );
}
