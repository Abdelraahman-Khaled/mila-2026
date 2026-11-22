// Chessboard geometry and piece artwork.

export const FILES = "abcdefgh";

export const sqToXY = (e) => [FILES.indexOf(e[0]), 8 - +e[1]];

export const isDark = (e, t) => (e + t) % 2 === 1;

export const BASE_PATH = "M24 90v-5c0-3.3 2.7-6 6-6h40c3.3 0 6 2.7 6 6v5Z";

export const PIECE_SHAPES = {
  pawn: (
    <>
      <circle cx="50" cy="27" r="11" />
      <path d="M38 44c0-3 3-5 12-5s12 2 12 5Z" />
      <path d="M42 44h16c0 12 3 24 8 35H34c5-11 8-23 8-35Z" />
    </>
  ),
  rook: (
    <>
      <path d="M31 16h9v7h5v-7h10v7h5v-7h9v15H31Z" />
      <path d="M33 31h34l-4 6H37Z" />
      <path d="M38 37h24l2 42H36Z" />
    </>
  ),
  bishop: (
    <>
      <circle cx="50" cy="13" r="4" />
      <path d="M50 18c10 7 14 15 14 22c0 6-5 9-14 9s-14-3-14-9c0-7 4-15 14-22Z" />
      <path d="M55 27l-8 10" fill={"none"} />
      <path d="M38 49h24v5H38Z" />
      <path d="M41 54h18c0 10 3 18 7 25H34c4-7 7-15 7-25Z" />
    </>
  ),
  queen: (
    <>
      <path d="M27 26l9 24h28l9-24l-12 11l-11-20l-11 20Z" />
      <circle cx="27" cy="24" r="3.5" />
      <circle cx="50" cy="15" r="3.5" />
      <circle cx="73" cy="24" r="3.5" />
      <path d="M36 50h28v5H36Z" />
      <path d="M39 55h22c0 9 3 17 7 24H32c4-7 7-15 7-24Z" />
    </>
  ),
  king: (
    <>
      <path d="M47 6h6v6h6v6h-6v7h-6v-7h-6v-6h6Z" />
      <path d="M50 25c-10 0-16 6-16 13c0 5 3 9 6 12h20c3-3 6-7 6-12c0-7-6-13-16-13Z" />
      <path d="M37 50h26v5H37Z" />
      <path d="M40 55h20c0 9 3 17 7 24H33c4-7 7-15 7-24Z" />
    </>
  ),
};

export const NAV_SQUARES = [
  {
    sq: "c6",
    label: "Work",
    labelAr: "أعمالنا",
    to: "/work",
    note: "Games we've won",
    noteAr: "ألعاب كسبناها",
  },
  {
    sq: "e6",
    label: "Services",
    labelAr: "خدماتنا",
    to: "/services",
    note: "Pick your problem",
    noteAr: "اختر مشكلتك",
  },
  {
    sq: "f5",
    label: "Approach",
    labelAr: "منهجنا",
    to: "/approach",
    note: "How we think",
    noteAr: "كيف نفكر",
  },
  {
    sq: "f3",
    label: "Playbook",
    labelAr: "دليل اللعب",
    to: "/playbook",
    note: "Our blog",
    noteAr: "مدونتنا",
  },
  {
    sq: "e2",
    label: "Contact",
    labelAr: "تواصل",
    to: "/contact",
    note: "Make your move",
    noteAr: "العب نقلتك",
  },
];

export const NAV_PIECES = [
  ["a8", "rook"],
  ["c8", "bishop"],
  ["d8", "queen"],
  ["e8", "king"],
  ["h8", "rook"],
  ["a7", "pawn"],
  ["b7", "pawn"],
  ["f7", "pawn"],
  ["g7", "pawn"],
  ["h7", "pawn"],
  ["g6", "pawn"],
];

export const cellStyle = (e, t, n = 8) => ({
  left: `${(e * 100) / n}%`,
  top: `${(t * 100) / n}%`,
  width: `${100 / n}%`,
  height: `${100 / n}%`,
});

export const knightTransform = (e, t, n = 1) =>
  `translate(${e * 100}%, ${t * 100}%) scale(${n})`;

export function lPath(e, t) {
  let [n, r] = e,
    [o, a] = t,
    l = [],
    s = Math.abs(o - n) >= Math.abs(a - r);
  if (s) {
    for (let p = n; p !== o; p += Math.sign(o - n)) l.push([p, r]);
    for (let p = r; p !== a; p += Math.sign(a - r)) l.push([o, p]);
  } else {
    for (let p = r; p !== a; p += Math.sign(a - r)) l.push([n, p]);
    for (let p = n; p !== o; p += Math.sign(o - n)) l.push([p, a]);
  }
  return {
    cells: l,
    corner: s ? [o, r] : [n, a],
  };
}

/** The 8 legal knight jumps (two squares one way, one square the other). */
const KNIGHT_JUMPS = [
  [1, 2], [2, 1], [2, -1], [1, -2],
  [-1, -2], [-2, -1], [-2, 1], [-1, 2],
];

/**
 * Shortest sequence of legal knight moves from `from` to `to` ([x, y] board
 * coords, 0–7), never landing on a square in `blocked` (other pieces).
 * Returns the landing squares after `from`, ending with `to`; [] if unreachable.
 */
export function knightRoute(from, to, blocked = []) {
  const key = ([x, y]) => x * 8 + y;
  const goal = key(to);
  const block = new Set(blocked.map(key).filter((k) => k !== goal));
  const prev = new Map([[key(from), null]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    if (key(cur) === goal) {
      const route = [];
      for (let k = goal; k !== key(from); k = prev.get(k)) route.unshift([Math.floor(k / 8), k % 8]);
      return route;
    }
    for (const [dx, dy] of KNIGHT_JUMPS) {
      const next = [cur[0] + dx, cur[1] + dy];
      const k = key(next);
      if (next[0] < 0 || next[0] > 7 || next[1] < 0 || next[1] > 7 || prev.has(k) || block.has(k)) continue;
      prev.set(k, key(cur));
      queue.push(next);
    }
  }
  return [];
}
