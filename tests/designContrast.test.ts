import test from 'node:test';
import assert from 'node:assert/strict';
import { COLOR_CONTRAST_PAIRS, V3_TOKENS } from '../client/src/config/site';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const channels = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

test('all Tropical Modernist v3 color pairs satisfy WCAG AA (>= 4.5:1)', () => {
  for (const pair of COLOR_CONTRAST_PAIRS) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    assert.ok(
      ratio >= pair.minRatio,
      `Contrast pair "${pair.label}" (${pair.fg} on ${pair.bg}) returned ${ratio.toFixed(2)}:1, expected >= ${pair.minRatio}:1`
    );
  }
});

test('key text links on cream meet WCAG AA luminance ratio', () => {
  assert.ok(contrastRatio(V3_TOKENS.papayaDark, V3_TOKENS.cream) >= 4.5);
  assert.ok(contrastRatio(V3_TOKENS.lagoonDark, V3_TOKENS.cream) >= 4.5);
  assert.ok(contrastRatio(V3_TOKENS.palm, V3_TOKENS.cream) >= 4.5);
});
