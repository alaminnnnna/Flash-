'use client';

import { create } from 'zustand';
import { focusAudioEngine } from '@/audio/audioEngine';
import { updateMediaSession } from '@/audio/mediaSession';
import { canAddLayer, type SoundLayerConfig } from '@/audio/mixer';
import { BUILT_IN_PRESETS, SOUND_CATALOG, type SoundPreset } from '@/audio/presets';
import { readStorage, removeStorage, writeStorage } from '@/utils/storage';

export type SleepTimerMode = 0 | 15 | 30 | 45 | 60 | 'end_of_doc';

interface PersistedSoundSettings {
  layers: SoundLayerConfig[];
  masterVolume: number;
  masterMuted: boolean;
  globalMuffle: number;
  autoSyncWithReading: boolean;
  duckOnPause: boolean;
  chimeEnabled: boolean;
  visualizerEnabled: boolean;
  customPresets: SoundPreset[];
  activePresetId: string | null;
}

export interface SoundState extends PersistedSoundSettings {
  isPlaying: boolean;
  isDucked: boolean;
  sleepTimerMode: SleepTimerMode;
  sleepTimerEndsAt: number | null;
  hydrated: boolean;

  hydrate: () => void;
  togglePlaySound: () => void;
  playSound: () => void;
  pauseSound: () => void;
  addLayer: (sourceId: SoundLayerConfig['sourceId'], customLabel?: string) => boolean;
  removeLayer: (layerId: string) => void;
  updateLayer: (layerId: string, patch: Partial<Pick<SoundLayerConfig, 'volume' | 'muted' | 'warmth'>>) => void;
  applyPreset: (presetId: string) => void;
  saveCustomPreset: (name: string) => void;
  deleteCustomPreset: (presetId: string) => void;
  setMasterVolume: (vol: number) => void;
  toggleMasterMute: () => void;
  setGlobalMuffle: (val: number) => void;
  setDuckingState: (ducked: boolean) => void;
  setSleepTimer: (mode: SleepTimerMode) => void;
  updateSoundPref: <
    K extends 'autoSyncWithReading' | 'duckOnPause' | 'chimeEnabled' | 'visualizerEnabled'
  >(
    key: K,
    val: SoundState[K]
  ) => void;
  importSoundData: (data: Partial<PersistedSoundSettings>) => void;
  resetSoundData: () => void;
}

const STORAGE_KEY = 'flash_reader_sound_v2';

const DEFAULT_LAYERS: SoundLayerConfig[] = [
  {
    id: 'layer_default_1',
    sourceId: 'brown-noise',
    label: 'Brown Noise',
    category: 'noise',
    volume: 0.55,
    muted: false,
    warmth: 0.55,
  },
];

const DEFAULT_SOUND: PersistedSoundSettings = {
  layers: DEFAULT_LAYERS,
  masterVolume: 0.7,
  masterMuted: false,
  globalMuffle: 1,
  autoSyncWithReading: true,
  duckOnPause: true,
  chimeEnabled: true,
  visualizerEnabled: true,
  customPresets: [],
  activePresetId: null,
};

function persist(state: SoundState) {
  writeStorage<PersistedSoundSettings>(STORAGE_KEY, {
    layers: state.layers,
    masterVolume: state.masterVolume,
    masterMuted: state.masterMuted,
    globalMuffle: state.globalMuffle,
    autoSyncWithReading: state.autoSyncWithReading,
    duckOnPause: state.duckOnPause,
    chimeEnabled: state.chimeEnabled,
    visualizerEnabled: state.visualizerEnabled,
    customPresets: state.customPresets,
    activePresetId: state.activePresetId,
  });
}

function syncEngine(state: SoundState) {
  focusAudioEngine.setMasterSettings({
    masterVolume: state.masterVolume,
    masterMuted: state.masterMuted,
    globalMuffle: state.globalMuffle,
    isDucked: state.duckOnPause && state.isDucked,
  });
  focusAudioEngine.syncLayers(state.layers, state.isPlaying);

  const allPresets = [...BUILT_IN_PRESETS, ...state.customPresets];
  const presetName = allPresets.find((p) => p.id === state.activePresetId)?.name;
  updateMediaSession({
    title: presetName ?? (state.layers.map((l) => l.label).join(' + ') || 'Focus Sound Studio'),
    subtitle: 'Flash Focus Audio',
    isPlaying: state.isPlaying,
    handlers: {
      onPlay: () => useSoundStore.getState().playSound(),
      onPause: () => useSoundStore.getState().pauseSound(),
      onPreviousTrack: () => {
        const idx = Math.max(0, allPresets.findIndex((p) => p.id === state.activePresetId));
        const prev = allPresets[(idx - 1 + allPresets.length) % allPresets.length];
        if (prev) useSoundStore.getState().applyPreset(prev.id);
      },
      onNextTrack: () => {
        const idx = allPresets.findIndex((p) => p.id === state.activePresetId);
        const next = allPresets[(idx + 1) % allPresets.length];
        if (next) useSoundStore.getState().applyPreset(next.id);
      },
    },
  });
}

let sleepTimerHandle: ReturnType<typeof setTimeout> | null = null;

export const useSoundStore = create<SoundState>((set, get) => ({
  ...DEFAULT_SOUND,
  isPlaying: false,
  isDucked: false,
  sleepTimerMode: 0,
  sleepTimerEndsAt: null,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const saved = readStorage<Partial<PersistedSoundSettings> | null>(STORAGE_KEY, null);
    set({
      ...DEFAULT_SOUND,
      ...(saved ?? {}),
      layers: saved?.layers?.length ? saved.layers : DEFAULT_LAYERS,
      hydrated: true,
    });
  },

  togglePlaySound: () => {
    if (get().isPlaying) {
      get().pauseSound();
    } else {
      get().playSound();
    }
  },

  playSound: () => {
    if (get().layers.length === 0) {
      set({ layers: DEFAULT_LAYERS });
    }
    set({ isPlaying: true });
    syncEngine(get());
  },

  pauseSound: () => {
    set({ isPlaying: false });
    focusAudioEngine.fadeOutAndStop(1.5);
    updateMediaSession({
      title: 'Focus Sound Studio',
      subtitle: 'Paused',
      isPlaying: false,
      handlers: {
        onPlay: () => get().playSound(),
        onPause: () => get().pauseSound(),
        onPreviousTrack: () => {},
        onNextTrack: () => {},
      },
    });
  },

  addLayer: (sourceId, customLabel) => {
    const layers = get().layers;
    if (!canAddLayer(layers.length)) return false;

    const catalogItem = SOUND_CATALOG.find((c) => c.id === sourceId);
    const newLayer: SoundLayerConfig = {
      id: `lyr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sourceId,
      label: customLabel ?? catalogItem?.label ?? 'Custom Track',
      category: catalogItem?.category ?? 'custom',
      volume: 0.55,
      muted: false,
      warmth: catalogItem?.defaultWarmth ?? 0.75,
    };

    const nextLayers = [...layers, newLayer];
    set({ layers: nextLayers, activePresetId: null });
    persist(get());
    if (get().isPlaying) syncEngine(get());
    return true;
  },

  removeLayer: (layerId) => {
    const nextLayers = get().layers.filter((l) => l.id !== layerId);
    set({ layers: nextLayers, activePresetId: null });
    if (nextLayers.length === 0 && get().isPlaying) {
      set({ isPlaying: false });
      focusAudioEngine.fadeOutAndStop(0.5);
    } else if (get().isPlaying) {
      syncEngine(get());
    }
    persist(get());
  },

  updateLayer: (layerId, patch) => {
    const nextLayers = get().layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l));
    set({ layers: nextLayers });
    persist(get());
    if (get().isPlaying) syncEngine(get());
  },

  applyPreset: (presetId) => {
    const allPresets = [...BUILT_IN_PRESETS, ...get().customPresets];
    const preset = allPresets.find((p) => p.id === presetId);
    if (!preset) return;

    const nextLayers: SoundLayerConfig[] = preset.layers.map((l, idx) => ({
      ...l,
      id: `lyr_${Date.now()}_${idx}`,
    }));
    set({
      layers: nextLayers,
      activePresetId: preset.id,
      isPlaying: true,
    });
    persist(get());
    syncEngine(get());
  },

  saveCustomPreset: (name) => {
    const trimmed = name.trim();
    if (!trimmed || get().layers.length === 0) return;
    const preset: SoundPreset = {
      id: `preset_custom_${Date.now()}`,
      name: trimmed.slice(0, 32),
      subtitle: get()
        .layers.map((l) => l.label)
        .join(' + '),
      isCustom: true,
      layers: get().layers.map(({ id: _ignored, ...rest }) => {
        void _ignored;
        return rest;
      }),
    };
    const nextCustom = [preset, ...get().customPresets];
    set({ customPresets: nextCustom, activePresetId: preset.id });
    persist(get());
  },

  deleteCustomPreset: (presetId) => {
    const nextCustom = get().customPresets.filter((p) => p.id !== presetId);
    set({
      customPresets: nextCustom,
      activePresetId: get().activePresetId === presetId ? null : get().activePresetId,
    });
    persist(get());
  },

  setMasterVolume: (vol) => {
    set({ masterVolume: Math.max(0, Math.min(1, vol)) });
    persist(get());
    if (get().isPlaying) syncEngine(get());
  },

  toggleMasterMute: () => {
    set({ masterMuted: !get().masterMuted });
    persist(get());
    if (get().isPlaying) syncEngine(get());
  },

  setGlobalMuffle: (val) => {
    set({ globalMuffle: Math.max(0, Math.min(1, val)) });
    persist(get());
    if (get().isPlaying) syncEngine(get());
  },

  setDuckingState: (ducked) => {
    if (get().isDucked === ducked) return;
    set({ isDucked: ducked });
    if (get().isPlaying) {
      focusAudioEngine.setMasterSettings({
        masterVolume: get().masterVolume,
        masterMuted: get().masterMuted,
        globalMuffle: get().globalMuffle,
        isDucked: get().duckOnPause && ducked,
        fadeDurationSec: 0.4,
      });
    }
  },

  setSleepTimer: (mode) => {
    if (sleepTimerHandle) {
      clearTimeout(sleepTimerHandle);
      sleepTimerHandle = null;
    }
    if (mode === 0) {
      set({ sleepTimerMode: 0, sleepTimerEndsAt: null });
      return;
    }
    if (mode === 'end_of_doc') {
      set({ sleepTimerMode: 'end_of_doc', sleepTimerEndsAt: null });
      return;
    }
    const ms = mode * 60 * 1000;
    const endsAt = Date.now() + ms;
    set({ sleepTimerMode: mode, sleepTimerEndsAt: endsAt });

    sleepTimerHandle = setTimeout(() => {
      if (get().isPlaying) {
        focusAudioEngine.fadeOutAndStop(10);
        setTimeout(() => {
          set({ isPlaying: false, sleepTimerMode: 0, sleepTimerEndsAt: null });
        }, 10000);
      } else {
        set({ sleepTimerMode: 0, sleepTimerEndsAt: null });
      }
    }, ms);
  },

  updateSoundPref: (key, val) => {
    set({ [key]: val } as Partial<SoundState>);
    persist(get());
    if (get().isPlaying) syncEngine(get());
  },

  importSoundData: (data) => {
    set({
      ...DEFAULT_SOUND,
      ...data,
      layers: data.layers?.length ? data.layers : DEFAULT_LAYERS,
      hydrated: true,
    });
    persist(get());
  },

  resetSoundData: () => {
    if (sleepTimerHandle) clearTimeout(sleepTimerHandle);
    focusAudioEngine.fadeOutAndStop(0.2);
    removeStorage(STORAGE_KEY);
    set({
      ...DEFAULT_SOUND,
      isPlaying: false,
      isDucked: false,
      sleepTimerMode: 0,
      sleepTimerEndsAt: null,
      hydrated: true,
    });
  },
}));
