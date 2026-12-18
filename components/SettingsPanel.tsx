'use client';

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LanguageMode } from '@/engine/orp';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useReaderStore } from '@/store/useReaderStore';
import {
  ACCENT_OPTIONS,
  type ReaderFont,
  type ReaderTheme,
  type UiLanguage,
  useSettingsStore,
} from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';
import { useStatsStore } from '@/store/useStatsStore';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

type SettingsGroup = 'reading' | 'display' | 'focus' | 'language';

const FONT_OPTIONS: { value: ReaderFont; label: string }[] = [
  { value: 'sans', label: 'DM Sans' },
  { value: 'serif', label: 'Lora Serif' },
  { value: 'mono', label: 'JetBrains Mono' },
  { value: 'accessible', label: 'Atkinson Hyperlegible' },
  { value: 'bangla-sans', label: 'Hind Siliguri (বাংলা)' },
  { value: 'bangla-serif', label: 'Noto Serif Bengali (বাংলা)' },
];

const THEME_OPTIONS: { value: ReaderTheme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'dark', label: 'Dark' },
  { value: 'amoled', label: 'AMOLED' },
  { value: 'auto', label: 'Auto' },
];

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const settings = useSettingsStore();
  const syncTimingChanges = useReaderStore((s) => s.syncTimingChanges);
  const clearDocument = useReaderStore((s) => s.clearDocument);
  const resetAllLibraryData = useLibraryStore((s) => s.resetAllLibraryData);
  const resetAllStats = useStatsStore((s) => s.resetAllStats);
  const resetSoundData = useSoundStore((s) => s.resetSoundData);

  const [group, setGroup] = useState<SettingsGroup>('reading');
  const [search, setSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleTimingUpdate = <
    K extends
      | 'wpm'
      | 'smartPause'
      | 'rampUpEnabled'
      | 'rampUpDurationSec'
      | 'speedTrainerEnabled'
      | 'speedTrainerCapWpm'
      | 'adaptiveEnabled'
      | 'chunkSize'
  >(
    key: K,
    val: (typeof settings)[K]
  ) => {
    settings.updateSetting(key, val);
    syncTimingChanges();
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearDocument();
    resetAllLibraryData();
    resetAllStats();
    resetSoundData();
    settings.resetSettings();
    setConfirmReset(false);
    onClose();
  };

  const q = search.trim().toLowerCase();
  const showGroup = (g: SettingsGroup, keywords: string) => {
    if (!q) return group === g;
    return keywords.toLowerCase().includes(q);
  };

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
          aria-label="Reader settings"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[420px] max-h-[88dvh] sm:max-h-full sm:h-full flex flex-col rounded-t-[28px] sm:rounded-t-none sm:rounded-l-[28px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
            </div>

            <div
              className="flex items-center justify-between px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Group Tabs */}
            <div className="px-6 pt-4 pb-2 space-y-3">
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ backgroundColor: 'var(--bg-canvas)' }}
              >
                <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search settings..."
                  aria-label="Search settings"
                  className="w-full bg-transparent text-xs outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>

              {!q && (
                <div className="grid grid-cols-4 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                  {(
                    [
                      { id: 'reading', label: 'Reading' },
                      { id: 'display', label: 'Display' },
                      { id: 'focus', label: 'Focus' },
                      { id: 'language', label: 'Data' },
                    ] as { id: SettingsGroup; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGroup(tab.id)}
                      className="min-h-[34px] rounded-lg text-xs font-medium"
                      style={
                        group === tab.id
                          ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                          : { color: 'var(--text-muted)' }
                      }
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 text-sm">
              {/* READING */}
              {showGroup(
                'reading',
                'wpm speed smart pause multipliers ramp up speed trainer adaptive chunk ghost'
              ) && (
                <section className="space-y-4">
                  <SliderField
                    id="settings-wpm"
                    label="Speed (WPM)"
                    valueText={`${settings.wpm} WPM`}
                    min={100}
                    max={1200}
                    step={10}
                    value={settings.wpm}
                    onChange={(v) => handleTimingUpdate('wpm', v)}
                  />

                  <div>
                    <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Words per flash (chunk size)
                    </label>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      {([1, 2, 3] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleTimingUpdate('chunkSize', sz)}
                          className="min-h-[34px] rounded-lg text-xs font-medium"
                          style={
                            settings.chunkSize === sz
                              ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          {sz} {sz === 1 ? 'word' : 'words'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ToggleRow
                    label="Smart pauses"
                    description="Pause longer on punctuation, numbers, long words, and paragraph breaks"
                    checked={settings.smartPause}
                    onChange={(v) => handleTimingUpdate('smartPause', v)}
                  />

                  {settings.smartPause && (
                    <div className="rounded-2xl p-3.5 space-y-2.5" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        Advanced pause multipliers
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <MultiplierInput
                          label="Comma / ;"
                          value={settings.multipliers.comma}
                          onChange={(v) => {
                            settings.updateMultiplier('comma', v);
                            syncTimingChanges();
                          }}
                        />
                        <MultiplierInput
                          label="Sentence (. ! ? ।)"
                          value={settings.multipliers.sentence}
                          onChange={(v) => {
                            settings.updateMultiplier('sentence', v);
                            syncTimingChanges();
                          }}
                        />
                        <MultiplierInput
                          label="Paragraph"
                          value={settings.multipliers.paragraph}
                          onChange={(v) => {
                            settings.updateMultiplier('paragraph', v);
                            syncTimingChanges();
                          }}
                        />
                        <MultiplierInput
                          label="Numbers"
                          value={settings.multipliers.number}
                          onChange={(v) => {
                            settings.updateMultiplier('number', v);
                            syncTimingChanges();
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <ToggleRow
                    label="Ramp-up mode"
                    description="Start at 60% WPM and linearly accelerate"
                    checked={settings.rampUpEnabled}
                    onChange={(v) => handleTimingUpdate('rampUpEnabled', v)}
                  />
                  {settings.rampUpEnabled && (
                    <SliderField
                      id="settings-ramp"
                      label="Ramp-up duration"
                      valueText={`${settings.rampUpDurationSec}s`}
                      min={10}
                      max={60}
                      step={5}
                      value={settings.rampUpDurationSec}
                      onChange={(v) => handleTimingUpdate('rampUpDurationSec', v)}
                    />
                  )}

                  <ToggleRow
                    label="Speed trainer"
                    description="Automatically increase +10 WPM every minute up to cap"
                    checked={settings.speedTrainerEnabled}
                    onChange={(v) => handleTimingUpdate('speedTrainerEnabled', v)}
                  />
                  {settings.speedTrainerEnabled && (
                    <SliderField
                      id="settings-trainer-cap"
                      label="Speed trainer cap"
                      valueText={`${settings.speedTrainerCapWpm} WPM`}
                      min={350}
                      max={1200}
                      step={25}
                      value={settings.speedTrainerCapWpm}
                      onChange={(v) => handleTimingUpdate('speedTrainerCapWpm', v)}
                    />
                  )}

                  <ToggleRow
                    label="Adaptive pacing"
                    description="Gently eases speed if you rewind frequently"
                    checked={settings.adaptiveEnabled}
                    onChange={(v) => handleTimingUpdate('adaptiveEnabled', v)}
                  />

                  <ToggleRow
                    label="Peripheral ghost words"
                    description="Show faint previous and next words at 8% opacity"
                    checked={settings.ghostWordsEnabled}
                    onChange={(v) => settings.updateSetting('ghostWordsEnabled', v)}
                  />
                </section>
              )}

              {/* DISPLAY */}
              {showGroup(
                'display',
                'theme light dark sepia amoled auto accent color font size orp fixation guides zen vignette blue light brightness split'
              ) && (
                <section className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Theme
                    </label>
                    <div className="grid grid-cols-5 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      {THEME_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => settings.updateSetting('theme', opt.value)}
                          className="min-h-[34px] rounded-lg text-[11px] font-medium"
                          style={
                            settings.theme === opt.value
                              ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Accent color
                    </label>
                    <div className="flex items-center gap-3">
                      {ACCENT_OPTIONS.map((opt) => {
                        const active = settings.accentColor === opt.hex;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => settings.updateSetting('accentColor', opt.hex)}
                            aria-label={`Select ${opt.label} accent`}
                            aria-pressed={active}
                            className={`w-7 h-7 rounded-full transition-transform ${
                              active
                                ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                                : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: opt.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="font-family-select"
                      className="block text-xs font-medium mb-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Reading font
                    </label>
                    <select
                      id="font-family-select"
                      value={settings.fontFamily}
                      onChange={(e) => settings.updateSetting('fontFamily', e.target.value as ReaderFont)}
                      className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <SliderField
                    id="font-size-slider"
                    label="Word size"
                    valueText={`${settings.fontSize}px`}
                    min={32}
                    max={140}
                    step={4}
                    value={settings.fontSize}
                    onChange={(v) => settings.updateSetting('fontSize', v)}
                  />

                  <ToggleRow
                    label="ORP highlight"
                    description="Highlight the focal letter in your accent color"
                    checked={settings.showOrpHighlight}
                    onChange={(v) => settings.updateSetting('showOrpHighlight', v)}
                  />

                  <ToggleRow
                    label="Fixation guides"
                    description="Show vertical anchor ticks above and below the ORP letter"
                    checked={settings.fixationGuides}
                    onChange={(v) => settings.updateSetting('fixationGuides', v)}
                  />

                  {settings.fixationGuides && (
                    <ToggleRow
                      label="Horizontal guide line"
                      description="Show a faint baseline across the stage"
                      checked={settings.fixationHorizontalLine}
                      onChange={(v) => settings.updateSetting('fixationHorizontalLine', v)}
                    />
                  )}

                  <ToggleRow
                    label="Zen mode"
                    description="Soft edge vignette and hide bottom progress line when idle"
                    checked={settings.zenMode}
                    onChange={(v) => settings.updateSetting('zenMode', v)}
                  />

                  <SliderField
                    id="blue-light-slider"
                    label="Blue-light warm filter"
                    valueText={`${Math.round((settings.blueLightFilter / 0.4) * 100)}%`}
                    min={0}
                    max={0.4}
                    step={0.04}
                    value={settings.blueLightFilter}
                    onChange={(v) => settings.updateSetting('blueLightFilter', v)}
                  />

                  <SliderField
                    id="dimmer-slider"
                    label="Brightness dimmer"
                    valueText={`${Math.round((settings.brightnessDimmer / 0.5) * 100)}%`}
                    min={0}
                    max={0.5}
                    step={0.05}
                    value={settings.brightnessDimmer}
                    onChange={(v) => settings.updateSetting('brightnessDimmer', v)}
                  />
                </section>
              )}

              {/* FOCUS */}
              {showGroup(
                'focus',
                'focus mode auto hide delay pomodoro break daily goal wake lock haptics'
              ) && (
                <section className="space-y-4">
                  <ToggleRow
                    label="Focus mode auto-hide"
                    description="Fade out UI chrome and cursor while reading"
                    checked={settings.focusMode}
                    onChange={(v) => settings.updateSetting('focusMode', v)}
                  />

                  {settings.focusMode && (
                    <SliderField
                      id="autohide-slider"
                      label="Auto-hide delay"
                      valueText={`${(settings.autoHideDelayMs / 1000).toFixed(1)}s`}
                      min={1000}
                      max={5000}
                      step={500}
                      value={settings.autoHideDelayMs}
                      onChange={(v) => settings.updateSetting('autoHideDelayMs', v)}
                    />
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <SliderField
                      id="pomodoro-focus"
                      label="Focus length"
                      valueText={`${settings.focusDurationMin}m`}
                      min={10}
                      max={60}
                      step={5}
                      value={settings.focusDurationMin}
                      onChange={(v) => settings.updateSetting('focusDurationMin', v)}
                    />
                    <SliderField
                      id="pomodoro-break"
                      label="Break length"
                      valueText={`${settings.breakDurationMin}m`}
                      min={2}
                      max={15}
                      step={1}
                      value={settings.breakDurationMin}
                      onChange={(v) => settings.updateSetting('breakDurationMin', v)}
                    />
                  </div>

                  <SliderField
                    id="daily-goal"
                    label="Daily word goal"
                    valueText={`${settings.dailyGoalWords.toLocaleString()}`}
                    min={500}
                    max={10000}
                    step={250}
                    value={settings.dailyGoalWords}
                    onChange={(v) => settings.updateSetting('dailyGoalWords', v)}
                  />

                  <ToggleRow
                    label="Keep screen awake (Wake Lock)"
                    description="Prevent display sleep during playback"
                    checked={settings.wakeLockEnabled}
                    onChange={(v) => settings.updateSetting('wakeLockEnabled', v)}
                  />

                  <ToggleRow
                    label="Mobile haptic feedback"
                    description="Subtle vibration on tap and swipe gestures"
                    checked={settings.hapticsEnabled}
                    onChange={(v) => settings.updateSetting('hapticsEnabled', v)}
                  />
                </section>
              )}

              {/* LANGUAGE & DATA */}
              {showGroup(
                'language',
                'language english bangla url import reset data'
              ) && (
                <section className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      Interface language
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      {(
                        [
                          { id: 'en', label: 'English' },
                          { id: 'bn', label: 'বাংলা' },
                        ] as { id: UiLanguage; label: string }[]
                      ).map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => settings.updateSetting('uiLanguage', lang.id)}
                          className="min-h-[34px] rounded-lg text-xs font-medium"
                          style={
                            settings.uiLanguage === lang.id
                              ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      ORP language mode
                    </label>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      {(['auto', 'english', 'bangla'] as LanguageMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => settings.updateSetting('languageMode', mode)}
                          className="min-h-[34px] rounded-lg text-xs font-medium capitalize"
                          style={
                            settings.languageMode === mode
                              ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ToggleRow
                    label="URL import (experimental)"
                    description="Allow fetching plain text from CORS-enabled URLs"
                    checked={settings.enableUrlImport}
                    onChange={(v) => settings.updateSetting('enableUrlImport', v)}
                  />

                  <div className="pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="w-full min-h-[42px] px-4 rounded-xl text-xs font-semibold transition-colors"
                      style={
                        confirmReset
                          ? { backgroundColor: '#DC2626', color: '#FFFFFF' }
                          : { backgroundColor: 'var(--bg-canvas)', color: '#DC2626' }
                      }
                    >
                      {confirmReset
                        ? 'Click again to erase all documents, audio presets, stats, and settings'
                        : 'Reset all local data'}
                    </button>
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SliderField({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </label>
        <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {valueText}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flash-slider w-full"
      />
    </div>
  );
}

function MultiplierInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <input
        type="number"
        min={1}
        max={5}
        step={0.1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-14 px-2 py-1 rounded-lg text-right tabular-nums outline-none"
        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
      />
    </label>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-10 h-5 rounded-full transition-colors duration-200"
        style={{ backgroundColor: checked ? 'var(--accent)' : 'var(--bg-subtle)' }}
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
