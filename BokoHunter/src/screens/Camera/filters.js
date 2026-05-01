/**
 * Filter presets for the post-capture review screen.
 *
 * Simple filters use `overlay` (single RGBA color).
 * Complex filters use `overlays` (array of positioned color bands).
 * `preview` overrides the dot color shown in the filter strip.
 */

const FILTERS = [
  { id: 'normal', label: 'Normal', overlay: null },
  { id: 'london', label: 'London', overlay: 'rgba(70, 90, 120, 0.55)' },
  { id: 'salamanca', label: 'Salamanca', overlay: 'rgba(215, 120, 0, 0.44)' },
  { id: 'vivid', label: 'Vivid', overlay: 'rgba(40, 0, 80, 0.12)' },
  {
    id: 'glitch',
    label: 'Glitched',
    overlay: null,
    preview: 'rgba(0, 255, 200, 0.7)',
    overlays: [
      { color: 'rgba(0, 255, 255, 0.30)', top: '0%', height: '33%', left: -6 },
      { color: 'rgba(255, 0, 100, 0.28)', top: '33%', height: '34%', left: 8 },
      { color: 'rgba(50, 255, 0, 0.24)', top: '66%', height: '34%', left: -4 },
    ],
  },
  { id: 'grain', label: 'Grainy', overlay: 'rgba(20, 15, 8, 0.48)' },
];

export default FILTERS;
