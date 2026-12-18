import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_SOUND_LAYERS,
  canAddLayer,
  computeLayerGain,
  computeMasterGain,
  warmthToCutoffHz,
} from './mixer';

test('mixer enforces max 4 layers', () => {
  assert.equal(MAX_SOUND_LAYERS, 4);
  assert.equal(canAddLayer(0), true);
  assert.equal(canAddLayer(3), true);
  assert.equal(canAddLayer(4), false);
});

test('computeLayerGain applies mute and perceptual curve', () => {
  assert.equal(computeLayerGain({ volume: 0.8, muted: true }), 0);
  assert.equal(computeLayerGain({ volume: 0, muted: false }), 0);
  assert.equal(computeLayerGain({ volume: 1, muted: false }), 1);
  assert.ok(Math.abs(computeLayerGain({ volume: 0.5, muted: false }) - 0.25) < 0.0001);
});

test('computeMasterGain applies mute and ducking cleanly', () => {
  assert.equal(computeMasterGain({ masterVolume: 0.8, masterMuted: true, isDucked: false }), 0);
  const full = computeMasterGain({ masterVolume: 1, masterMuted: false, isDucked: false });
  const ducked = computeMasterGain({
    masterVolume: 1,
    masterMuted: false,
    isDucked: true,
    duckingAmount: 0.4,
  });
  assert.equal(full, 1);
  assert.ok(Math.abs(ducked - 0.4) < 0.0001);
});

test('warmthToCutoffHz maps 0..1 logarithmically from 350Hz to 18000Hz', () => {
  assert.equal(warmthToCutoffHz(0), 350);
  assert.equal(warmthToCutoffHz(1), 18000);
  const mid = warmthToCutoffHz(0.5);
  assert.ok(mid > 2000 && mid < 3000);
});
