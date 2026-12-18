'use client';

import React from 'react';
import { Trash2, Volume2, VolumeX } from 'lucide-react';
import { MAX_SOUND_LAYERS } from '@/audio/mixer';
import { useSoundStore } from '@/store/useSoundStore';

export function Mixer() {
  const layers = useSoundStore((s) => s.layers);
  const masterVolume = useSoundStore((s) => s.masterVolume);
  const masterMuted = useSoundStore((s) => s.masterMuted);
  const globalMuffle = useSoundStore((s) => s.globalMuffle);
  const updateLayer = useSoundStore((s) => s.updateLayer);
  const removeLayer = useSoundStore((s) => s.removeLayer);
  const setMasterVolume = useSoundStore((s) => s.setMasterVolume);
  const toggleMasterMute = useSoundStore((s) => s.toggleMasterMute);
  const setGlobalMuffle = useSoundStore((s) => s.setGlobalMuffle);

  const hasBinaural = layers.some((l) => l.sourceId.startsWith('binaural-'));

  return (
    <div className="space-y-4">
      {/* Master & Global Muffle */}
      <div
        className="rounded-2xl p-4 space-y-3"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMasterMute}
              aria-label={masterMuted ? 'Unmute master audio' : 'Mute master audio'}
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
              style={{ color: masterMuted ? 'var(--text-muted)' : 'var(--accent)' }}
            >
              {masterMuted ? (
                <VolumeX className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Volume2 className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              Master volume
            </span>
          </div>
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {masterMuted ? 'Muted' : `${Math.round(masterVolume * 100)}%`}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={masterVolume}
          onChange={(e) => setMasterVolume(Number(e.target.value))}
          aria-label="Master sound volume"
          className="flash-slider w-full"
        />

        <div className="pt-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Global warmth (muffle)
            </span>
            <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {Math.round(globalMuffle * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={globalMuffle}
            onChange={(e) => setGlobalMuffle(Number(e.target.value))}
            aria-label="Global low-pass muffle"
            className="flash-slider w-full"
          />
        </div>
      </div>

      {hasBinaural && (
        <p className="text-xs px-1" style={{ color: 'var(--accent)' }}>
          Headphones recommended for binaural beats to separate left/right ear frequencies.
        </p>
      )}

      {/* Active Sound Layers (up to 4) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Active layers
          </span>
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {layers.length} / {MAX_SOUND_LAYERS}
          </span>
        </div>

        {layers.length === 0 ? (
          <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>
            Pick a preset or add sounds below to start mixing.
          </p>
        ) : (
          layers.map((layer) => (
            <div
              key={layer.id}
              className="rounded-2xl p-3.5 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-canvas)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {layer.label}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateLayer(layer.id, { muted: !layer.muted })}
                    aria-label={layer.muted ? `Unmute ${layer.label}` : `Mute ${layer.label}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                    style={{ color: layer.muted ? 'var(--text-muted)' : 'var(--text-primary)' }}
                  >
                    {layer.muted ? (
                      <VolumeX className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLayer(layer.id)}
                    aria-label={`Remove ${layer.label}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>
                    <span>Level</span>
                    <span className="tabular-nums">{Math.round(layer.volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={layer.volume}
                    onChange={(e) => updateLayer(layer.id, { volume: Number(e.target.value) })}
                    aria-label={`${layer.label} volume`}
                    className="flash-slider w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>
                    <span>Warmth</span>
                    <span className="tabular-nums">{Math.round(layer.warmth * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={layer.warmth}
                    onChange={(e) => updateLayer(layer.id, { warmth: Number(e.target.value) })}
                    aria-label={`${layer.label} warmth filter`}
                    className="flash-slider w-full"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
