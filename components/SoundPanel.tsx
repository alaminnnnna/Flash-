'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Trash2, Upload, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { focusAudioEngine } from '@/audio/audioEngine';
import { canAddLayer, type SoundCategory } from '@/audio/mixer';
import { BUILT_IN_PRESETS, SOUND_CATALOG } from '@/audio/presets';
import { type SleepTimerMode, useSoundStore } from '@/store/useSoundStore';
import {
  deleteAudioTrack,
  listAudioTracks,
  saveAudioTrack,
  type StoredAudioTrack,
} from '@/utils/indexedDb';
import { Mixer } from './Mixer';

interface SoundPanelProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: { id: SoundCategory; label: string }[] = [
  { id: 'noise', label: 'Noise' },
  { id: 'nature', label: 'Nature' },
  { id: 'ambience', label: 'Ambience' },
  { id: 'tones', label: 'Tones' },
  { id: 'music', label: 'Pads' },
  { id: 'custom', label: 'Your Audio' },
];

export function SoundPanel({ open, onClose }: SoundPanelProps) {
  const isPlaying = useSoundStore((s) => s.isPlaying);
  const layers = useSoundStore((s) => s.layers);
  const customPresets = useSoundStore((s) => s.customPresets);
  const activePresetId = useSoundStore((s) => s.activePresetId);
  const sleepTimerMode = useSoundStore((s) => s.sleepTimerMode);
  const autoSyncWithReading = useSoundStore((s) => s.autoSyncWithReading);
  const duckOnPause = useSoundStore((s) => s.duckOnPause);
  const chimeEnabled = useSoundStore((s) => s.chimeEnabled);
  const visualizerEnabled = useSoundStore((s) => s.visualizerEnabled);

  const togglePlaySound = useSoundStore((s) => s.togglePlaySound);
  const addLayer = useSoundStore((s) => s.addLayer);
  const applyPreset = useSoundStore((s) => s.applyPreset);
  const saveCustomPreset = useSoundStore((s) => s.saveCustomPreset);
  const deleteCustomPreset = useSoundStore((s) => s.deleteCustomPreset);
  const setSleepTimer = useSoundStore((s) => s.setSleepTimer);
  const updateSoundPref = useSoundStore((s) => s.updateSoundPref);

  const [activeCategory, setActiveCategory] = useState<SoundCategory>('nature');
  const [presetName, setPresetName] = useState('');
  const [customTracks, setCustomTracks] = useState<StoredAudioTrack[]>([]);
  const orbRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    void listAudioTracks().then(setCustomTracks);
  }, [open]);

  useEffect(() => {
    if (!open || !isPlaying || !visualizerEnabled) {
      if (orbRef.current) {
        orbRef.current.style.transform = 'scale(0.9)';
      }
      return;
    }
    let rafId = 0;
    const loop = () => {
      if (orbRef.current) {
        const energy = focusAudioEngine.getAudioEnergy();
        orbRef.current.style.transform = `scale(${(1 + energy * 0.45).toFixed(3)})`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open, isPlaying, visualizerEnabled]);

  const handleUploadAudio = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const saved = await saveAudioTrack(file);
    setCustomTracks((prev) => [saved, ...prev]);
    addLayer(`custom:${saved.id}`, saved.name);
  };

  const handleDeleteTrack = async (id: string) => {
    await deleteAudioTrack(id);
    setCustomTracks((prev) => prev.filter((t) => t.id !== id));
  };

  const allPresets = [...BUILT_IN_PRESETS, ...customPresets];
  const categorySounds = SOUND_CATALOG.filter((s) => s.category === activeCategory);
  const layersFull = !canAddLayer(layers.length);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Focus Sound Studio"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[440px] max-h-[88dvh] sm:max-h-full sm:h-full flex flex-col rounded-t-[28px] sm:rounded-t-none sm:rounded-l-[28px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
            </div>

            {/* Header with pulsing orb & master play button */}
            <div
              className="flex items-center justify-between gap-3 px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  ref={orbRef}
                  aria-hidden="true"
                  className="w-8 h-8 rounded-full"
                  style={{
                    background: `radial-gradient(circle, var(--accent) 0%, transparent 72%)`,
                    transform: 'scale(0.9)',
                    opacity: isPlaying ? 0.9 : 0.35,
                  }}
                />
                <div>
                  <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Focus Sound Studio
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Offline Web Audio mixer
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlaySound}
                  aria-label={isPlaying ? 'Pause sound' : 'Play sound'}
                  data-testid="sound-play-toggle"
                  className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Sound Studio"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-sm">
              {/* One-tap Presets */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Presets
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {allPresets.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className="relative rounded-2xl p-3 transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                          outline: active ? '1.5px solid var(--accent)' : 'none',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => applyPreset(preset.id)}
                          className="w-full text-left pr-5"
                        >
                          <div className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                            {preset.name}
                          </div>
                          <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {preset.subtitle}
                          </div>
                        </button>
                        {preset.isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteCustomPreset(preset.id)}
                            aria-label={`Delete preset ${preset.name}`}
                            className="absolute top-2.5 right-2 p-1 rounded-lg hover:bg-[var(--bg-hover)]"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Save current mix as preset */}
                {layers.length > 0 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!presetName.trim()) return;
                      saveCustomPreset(presetName);
                      setPresetName('');
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      placeholder="Save current mix as preset..."
                      aria-label="Custom preset name"
                      className="flex-1 min-h-[38px] px-3 rounded-xl text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3 rounded-xl text-xs font-medium hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                      style={{ color: 'var(--accent)' }}
                    >
                      Save mix
                    </button>
                  </form>
                )}
              </section>

              {/* Active Mixer */}
              <Mixer />

              {/* Sound Library Browser */}
              <section className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Add sound layer
                  </h3>
                  {layersFull && (
                    <span className="text-[11px]" style={{ color: 'var(--accent)' }}>
                      Max 4 layers active
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className="min-h-[32px] px-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }
                            : { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-secondary)' }
                        }
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {activeCategory === 'custom' ? (
                  <div className="space-y-2.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/mpeg,audio/ogg,audio/wav,audio/*"
                      className="hidden"
                      onChange={(e) => {
                        void handleUploadAudio(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-[42px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)]"
                      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload MP3 / OGG / WAV (stored offline)</span>
                    </button>

                    {customTracks.map((trk) => (
                      <div
                        key={trk.id}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5"
                        style={{ backgroundColor: 'var(--bg-canvas)' }}
                      >
                        <button
                          type="button"
                          disabled={layersFull}
                          onClick={() => addLayer(`custom:${trk.id}`, trk.name)}
                          className="flex-1 text-left text-xs font-medium truncate disabled:opacity-40"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          + {trk.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTrack(trk.id)}
                          aria-label={`Delete ${trk.name}`}
                          className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {categorySounds.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={layersFull}
                        onClick={() => {
                          addLayer(item.id);
                          if (!isPlaying) togglePlaySound();
                        }}
                        className="flex items-center justify-between gap-3 text-left rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                        style={{ backgroundColor: 'var(--bg-canvas)' }}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {item.label}
                          </div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {item.description}
                            {item.requiresHeadphones ? ' · Use headphones' : ''}
                          </div>
                        </div>
                        <Plus className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Sleep Timer & Smart Behaviors */}
              <section className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Timer & smart behavior
                </h3>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Sleep / fade-out timer
                  </label>
                  <div className="grid grid-cols-6 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                    {(
                      [
                        { v: 0, l: 'Off' },
                        { v: 15, l: '15m' },
                        { v: 30, l: '30m' },
                        { v: 45, l: '45m' },
                        { v: 60, l: '60m' },
                        { v: 'end_of_doc', l: 'End' },
                      ] as { v: SleepTimerMode; l: string }[]
                    ).map((opt) => (
                      <button
                        key={String(opt.v)}
                        type="button"
                        onClick={() => setSleepTimer(opt.v)}
                        className="min-h-[32px] rounded-lg text-[11px] font-medium"
                        style={
                          sleepTimerMode === opt.v
                            ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                            : { color: 'var(--text-muted)' }
                        }
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>

                <SoundToggle
                  label="Auto-fade with reading"
                  checked={autoSyncWithReading}
                  onChange={(v) => updateSoundPref('autoSyncWithReading', v)}
                />
                <SoundToggle
                  label="Duck volume during pause / context"
                  checked={duckOnPause}
                  onChange={(v) => updateSoundPref('duckOnPause', v)}
                />
                <SoundToggle
                  label="Gentle chime at session / break"
                  checked={chimeEnabled}
                  onChange={(v) => updateSoundPref('chimeEnabled', v)}
                />
                <SoundToggle
                  label="Ambient visualizer pulse"
                  checked={visualizerEnabled}
                  onChange={(v) => updateSoundPref('visualizerEnabled', v)}
                />
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SoundToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-10 h-5 rounded-full transition-colors"
        style={{ backgroundColor: checked ? 'var(--accent)' : 'var(--bg-subtle)' }}
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
