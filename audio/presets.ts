import type { SoundCategory, SoundLayerConfig, SoundSourceId } from './mixer';

export interface SoundCatalogItem {
  id: SoundSourceId;
  label: string;
  category: SoundCategory;
  description: string;
  requiresHeadphones?: boolean;
  defaultWarmth: number;
}

export interface SoundPreset {
  id: string;
  name: string;
  subtitle: string;
  isCustom?: boolean;
  layers: Omit<SoundLayerConfig, 'id'>[];
}

export const SOUND_CATALOG: SoundCatalogItem[] = [
  // Noise
  { id: 'brown-noise', label: 'Brown Noise', category: 'noise', description: 'Deep, warm low-frequency masking', defaultWarmth: 0.55 },
  { id: 'pink-noise', label: 'Pink Noise', category: 'noise', description: 'Balanced natural spectrum', defaultWarmth: 0.7 },
  { id: 'white-noise', label: 'White Noise', category: 'noise', description: 'Crisp full-spectrum hiss', defaultWarmth: 0.65 },
  // Nature
  { id: 'rain-soft', label: 'Soft Rain', category: 'nature', description: 'Gentle steady rainfall', defaultWarmth: 0.75 },
  { id: 'rain-heavy', label: 'Heavy Rain', category: 'nature', description: 'Rich downpour on roof', defaultWarmth: 0.7 },
  { id: 'thunder', label: 'Distant Thunder', category: 'nature', description: 'Low rolling thunder rumbles', defaultWarmth: 0.45 },
  { id: 'ocean', label: 'Ocean Waves', category: 'nature', description: 'Slow rhythmic surf swells', defaultWarmth: 0.65 },
  { id: 'wind', label: 'Soft Wind', category: 'nature', description: 'Breathing breeze through pines', defaultWarmth: 0.6 },
  { id: 'forest', label: 'Forest & Birds', category: 'nature', description: 'Woodland air with soft birdsong', defaultWarmth: 0.85 },
  { id: 'river', label: 'River Stream', category: 'nature', description: 'Flowing brook over stones', defaultWarmth: 0.75 },
  // Ambience
  { id: 'fireplace', label: 'Fireplace Crackle', category: 'ambience', description: 'Warm hearth embers and pops', defaultWarmth: 0.7 },
  { id: 'cafe', label: 'Café Murmur', category: 'ambience', description: 'Soft distant coffeehouse hum', defaultWarmth: 0.6 },
  { id: 'crickets', label: 'Night Crickets', category: 'ambience', description: 'Calm summer evening chorus', defaultWarmth: 0.8 },
  { id: 'library', label: 'Library Hush', category: 'ambience', description: 'Quiet room tone and air', defaultWarmth: 0.5 },
  { id: 'fan', label: 'Fan / AC Hum', category: 'ambience', description: 'Steady mechanical drone', defaultWarmth: 0.55 },
  // Tones
  {
    id: 'binaural-alpha',
    label: 'Alpha Binaural (10Hz)',
    category: 'tones',
    description: 'Relaxed focus',
    requiresHeadphones: true,
    defaultWarmth: 0.85,
  },
  {
    id: 'binaural-beta',
    label: 'Beta Binaural (18Hz)',
    category: 'tones',
    description: 'Alert concentration',
    requiresHeadphones: true,
    defaultWarmth: 0.85,
  },
  {
    id: 'binaural-theta',
    label: 'Theta Binaural (6Hz)',
    category: 'tones',
    description: 'Deep calm absorption',
    requiresHeadphones: true,
    defaultWarmth: 0.85,
  },
  {
    id: 'isochronic-alpha',
    label: 'Alpha Isochronic (10Hz)',
    category: 'tones',
    description: 'Rhythmic pulse (works on speakers)',
    defaultWarmth: 0.8,
  },
  // Generative Pads
  { id: 'pad-calm', label: 'Calm Pad', category: 'music', description: 'Warm evolving major-9th drones', defaultWarmth: 0.75 },
  { id: 'pad-dreamy', label: 'Dreamy Pad', category: 'music', description: 'Floating suspended chords', defaultWarmth: 0.8 },
  { id: 'pad-dark', label: 'Dark Pad', category: 'music', description: 'Deep minor ambient texture', defaultWarmth: 0.6 },
  { id: 'pad-bright', label: 'Bright Pad', category: 'music', description: 'Airy uplifting harmonics', defaultWarmth: 0.9 },
];

export const BUILT_IN_PRESETS: SoundPreset[] = [
  {
    id: 'preset-deep-focus',
    name: 'Deep Focus',
    subtitle: 'Brown noise + Alpha binaural',
    layers: [
      { sourceId: 'brown-noise', label: 'Brown Noise', category: 'noise', volume: 0.55, muted: false, warmth: 0.55 },
      { sourceId: 'binaural-alpha', label: 'Alpha Binaural (10Hz)', category: 'tones', volume: 0.35, muted: false, warmth: 0.85 },
    ],
  },
  {
    id: 'preset-rainy-study',
    name: 'Rainy Study',
    subtitle: 'Rain + soft thunder + calm pad',
    layers: [
      { sourceId: 'rain-soft', label: 'Soft Rain', category: 'nature', volume: 0.6, muted: false, warmth: 0.75 },
      { sourceId: 'thunder', label: 'Distant Thunder', category: 'nature', volume: 0.35, muted: false, warmth: 0.45 },
      { sourceId: 'pad-calm', label: 'Calm Pad', category: 'music', volume: 0.4, muted: false, warmth: 0.75 },
    ],
  },
  {
    id: 'preset-night-library',
    name: 'Night Library',
    subtitle: 'Library hush + night crickets',
    layers: [
      { sourceId: 'library', label: 'Library Hush', category: 'ambience', volume: 0.6, muted: false, warmth: 0.5 },
      { sourceId: 'crickets', label: 'Night Crickets', category: 'ambience', volume: 0.3, muted: false, warmth: 0.8 },
    ],
  },
  {
    id: 'preset-cozy-fire',
    name: 'Cozy Fire',
    subtitle: 'Fireplace crackle + dark pad',
    layers: [
      { sourceId: 'fireplace', label: 'Fireplace Crackle', category: 'ambience', volume: 0.65, muted: false, warmth: 0.7 },
      { sourceId: 'pad-dark', label: 'Dark Pad', category: 'music', volume: 0.35, muted: false, warmth: 0.6 },
    ],
  },
  {
    id: 'preset-ocean-calm',
    name: 'Ocean Calm',
    subtitle: 'Ocean waves + soft wind',
    layers: [
      { sourceId: 'ocean', label: 'Ocean Waves', category: 'nature', volume: 0.65, muted: false, warmth: 0.65 },
      { sourceId: 'wind', label: 'Soft Wind', category: 'nature', volume: 0.35, muted: false, warmth: 0.6 },
    ],
  },
  {
    id: 'preset-cafe-work',
    name: 'Café Work',
    subtitle: 'Café murmur + pink noise',
    layers: [
      { sourceId: 'cafe', label: 'Café Murmur', category: 'ambience', volume: 0.6, muted: false, warmth: 0.6 },
      { sourceId: 'pink-noise', label: 'Pink Noise', category: 'noise', volume: 0.3, muted: false, warmth: 0.7 },
    ],
  },
];
