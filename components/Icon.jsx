/**
 * Small inline SVG icons that replace text symbols (↗ ↓ ← → ↺ ✓ ✕ ✦ ●).
 * Nohemi and Clash Display have no arrow/dingbat glyphs, and the site uses
 * only those two fonts, so symbols are drawn as SVG. They inherit the text
 * colour and size (1em), so they sit in a line of text like a character.
 */
const STROKE = {
  ne: 'M7 17 17 7M8.5 7H17v8.5', // ↗
  down: 'M12 4v16M5.5 13.5 12 20l6.5-6.5', // ↓
  left: 'M20 12H4M10.5 5.5 4 12l6.5 6.5', // ←
  right: 'M4 12h16M13.5 5.5 20 12l-6.5 6.5', // →
  rotate: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.8h-4.8', // ↺
  check: 'M5 12.5 9.5 17 19 7', // ✓
  close: 'M6 6l12 12M18 6 6 18', // ✕
};
const FILL = {
  spark: 'M12 2c.7 5.4 4.6 9.3 10 10-5.4.7-9.3 4.6-10 10-.7-5.4-4.6-9.3-10-10 5.4-.7 9.3-4.6 10-10Z', // ✦
  dot: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z', // ●
};

export default function Icon({ name, className = '' }) {
  const filled = name in FILL;
  return (
    <svg
      className={'ic ' + className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={filled ? FILL[name] : STROKE[name]} />
    </svg>
  );
}
