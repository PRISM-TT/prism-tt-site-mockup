'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/*
 * HeroBackdrop — approved canvas exception (see AGENTS.md).
 * Single fixed full-window 2D canvas mounted in the root layout, behind
 * every page: slowly drifting thin-outlined chess pieces, Bluff playing
 * cards, UNO-style cards (coloured outer outlines, white interiors) and
 * jokers in the white/pink + UNO palette. One instance only; the layout
 * persists across navigations so the loop never restarts.
 * Constraints: outline-only (1–1.5px), no gradients/glow/blur/shadows,
 * no fonts/emoji/images/libraries, no mouse/scroll parallax, ~30 objects
 * desktop / 16 under 640px, depth via size/opacity/speed only,
 * rAF loop with DPR cap (1.5 above 1920px) + resize handling,
 * paused when hidden, one static frame on prefers-reduced-motion.
 * Home-only: central countdown band dimmed ×0.4, canvas dimmed to 0.5
 * past half the hero, and the narrower hover/click ignore list.
 * Off home: fixed 0.7 host opacity plus an extended ignore list (forms,
 * labels, headers, sections, lists) so shapes behind content stay quiet.
 * Listens for the Intro's "tt:intro-burst" event: energy ×5 decaying
 * back to 1 over ~1.4s (ignored under reduced motion; home-only source).
 * Scroll restoration lives in app/page.tsx, not here.
 */

type Kind = 'chess' | 'bluff' | 'uno' | 'joker';

interface Floater {
  readonly kind: Kind;
  readonly variant: number; // chess piece 0–5, bluff rank 0–4, uno face 0–11
  readonly suit: number; // bluff suit mark 0–3
  readonly color: string; // outline colour (UNO palette, else white)
  readonly depth: number; // 0 far … 1 near
  readonly accent: boolean; // pink instead of white (never on UNO cards)
  nx: number; // normalized position 0…1
  ny: number;
  readonly vx: number; // normalized units per second
  readonly vy: number;
  readonly sizeFrac: number; // height as fraction of min(w, h)
  readonly alpha: number; // base 0.08…0.35 (UNO cards up to 0.45)
  rot: number;
  readonly rotSpeed: number;
  flip: number;
  readonly flipSpeed: number;
  hoverS: number; // current hover scale (1.0 idle, eases toward hoverT)
  hoverT: number; // target hover scale (1.0 or ~1.15)
  bright: number; // 0…1 lerped brightness boost while hovered
  faceDown: boolean; // true once a manual flip has swapped to the back face
  flipP: number | null; // manual flip progress 0…1 over ~500ms, null when idle
}

/* Fixed seed so the layout is identical on every load. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAX_OBJECTS = 30;
const MOBILE_OBJECTS = 16;
const MOBILE_BREAKPOINT = 640;
const SEED = 20261014;
/* UNO outline palette — outlines only, low alpha, no fills. */
const UNO_RED = '#E03131';
const UNO_BLUE = '#1C7ED6';
const UNO_GREEN = '#2F9E44';
const UNO_YELLOW = '#F2C811';
const UNO_COLORS = [UNO_RED, UNO_BLUE, UNO_GREEN, UNO_YELLOW] as const;
const WHITE = '#fafafa';
/*
 * Build slots converted to jokers (replacing Bluff cards, total count
 * unchanged). Slots 4 and 13 are inside the mobile first-16, giving
 * ~4 jokers on desktop and 2 on mobile. Slots 13 and 28 render pink.
 */
const JOKER_SLOTS = [4, 13, 19, 28] as const;
const PINK_JOKER_SLOTS = [13, 28] as const;
/* Central countdown digits only (normalized y) — objects here are dimmed ×0.4. */
const BAND_TOP = 0.42;
const BAND_BOTTOM = 0.58;
/* Scroll past about half the hero height dims the canvas to 0.5. */
const DIM_OPACITY = 0.5;
/* Off the home page the canvas runs at 70% brightness for readability. */
const NON_HOME_OPACITY = 0.7;

function buildFloaters(): Floater[] {
  const rng = mulberry32(SEED);
  const out: Floater[] = [];
  let unoSeen = 0;
  for (let i = 0; i < MAX_OBJECTS; i += 1) {
    const isJoker = (JOKER_SLOTS as readonly number[]).includes(i);
    const kind: Kind = isJoker
      ? 'joker'
      : i % 3 === 0
        ? 'chess'
        : i % 3 === 1
          ? 'bluff'
          : 'uno';
    const depth = rng();
    const speed = 0.006 + depth * 0.018; // slow drift
    const angle = -Math.PI / 2 + (rng() - 0.5) * 1.2; // upward or diagonal
    const isUno = kind === 'uno';
    // UNO colours spread evenly across the UNO cards, seeded and stable.
    const color = isUno ? UNO_COLORS[unoSeen % UNO_COLORS.length] : WHITE;
    if (isUno) unoSeen += 1;
    out.push({
      kind,
      variant:
        kind === 'chess'
          ? Math.floor(rng() * 6)
          : kind === 'bluff'
            ? Math.floor(rng() * 5)
            : Math.floor(rng() * 12),
      suit: Math.floor(rng() * 4),
      color,
      depth,
      accent: isJoker
        ? (PINK_JOKER_SLOTS as readonly number[]).includes(i)
        : i % 8 === 7,
      nx: rng(),
      ny: rng(),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      sizeFrac: 0.05 + depth * 0.07,
      // UNO colours read at slightly higher alpha, still background-flat.
      alpha: isUno ? 0.08 + depth * 0.37 : 0.08 + depth * 0.27,
      rot: (rng() - 0.5) * 0.9,
      rotSpeed: (rng() - 0.5) * 0.3 * (0.5 + depth),
      flip: rng() * Math.PI * 2,
      flipSpeed: 0.4 + depth * 0.6,
      hoverS: 1,
      hoverT: 1,
      bright: 0,
      faceDown: false,
      flipP: null,
    });
  }
  return out;
}

/* ---------- tiny canvas helpers (primitives only) ---------- */

function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function poly(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<readonly [number, number]>,
  close = false,
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/*
 * Hand-drawn stroke glyphs (fonts are banned on this canvas).
 * Stroked inside the box (x, y, w, h). Covers 0–9, A, K, Q, J, O, E, R and +.
 */
function drawGlyph(
  ctx: CanvasRenderingContext2D,
  ch: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const X = (f: number): number => x + w * f;
  const Y = (f: number): number => y + h * f;
  switch (ch) {
    case '0':
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w * 0.38, h * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case '1':
      line(ctx, X(0.2), Y(0.16), X(0.55), Y(0));
      line(ctx, X(0.55), Y(0), X(0.55), Y(0.86));
      line(ctx, X(0.2), Y(0.86), X(0.9), Y(0.86));
      break;
    case '2':
      poly(ctx, [
        [X(0.05), Y(0.02)],
        [X(0.85), Y(0.02)],
        [X(0.85), Y(0.4)],
        [X(0.05), Y(0.86)],
        [X(0.9), Y(0.86)],
      ]);
      break;
    case '3':
      ctx.beginPath();
      ctx.arc(X(0.35), Y(0.26), w * 0.42, -1.2, 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(0.35), Y(0.72), w * 0.48, -1.3, 1.3);
      ctx.stroke();
      break;
    case '4':
      line(ctx, X(0.05), Y(0), X(0.05), Y(0.55));
      line(ctx, X(0.05), Y(0.55), X(0.95), Y(0.55));
      line(ctx, X(0.68), Y(0), X(0.68), Y(1));
      break;
    case '5':
      poly(ctx, [
        [X(0.9), Y(0.02)],
        [X(0.1), Y(0.02)],
        [X(0.1), Y(0.45)],
        [X(0.75), Y(0.45)],
        [X(0.8), Y(0.85)],
        [X(0.1), Y(0.85)],
      ]);
      break;
    case '6':
      line(ctx, X(0.75), Y(0), X(0.25), Y(0.45));
      ctx.beginPath();
      ctx.ellipse(X(0.5), Y(0.7), w * 0.4, h * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case '7':
      line(ctx, X(0.05), Y(0.02), X(0.95), Y(0.02));
      line(ctx, X(0.85), Y(0.02), X(0.25), Y(1));
      break;
    case '8':
      ctx.beginPath();
      ctx.ellipse(X(0.5), Y(0.26), w * 0.32, h * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(X(0.5), Y(0.72), w * 0.4, h * 0.27, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case '9':
      ctx.beginPath();
      ctx.ellipse(X(0.5), Y(0.3), w * 0.4, h * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, X(0.75), Y(0.55), X(0.8), Y(1));
      break;
    case 'A':
      line(ctx, X(0.5), Y(0), X(0), Y(1));
      line(ctx, X(0.5), Y(0), X(1), Y(1));
      line(ctx, X(0.25), Y(0.62), X(0.75), Y(0.62));
      break;
    case 'K':
      line(ctx, X(0.15), Y(0), X(0.15), Y(1));
      line(ctx, X(0.15), Y(0.5), X(0.5), Y(0.5));
      line(ctx, X(0.5), Y(0.5), X(0.95), Y(0));
      line(ctx, X(0.5), Y(0.5), X(0.95), Y(1));
      break;
    case 'Q':
      ctx.beginPath();
      ctx.ellipse(X(0.45), Y(0.42), w * 0.38, h * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, X(0.6), Y(0.68), X(0.95), Y(0.98));
      break;
    case 'J':
      line(ctx, X(0.05), Y(0.02), X(0.95), Y(0.02));
      poly(ctx, [
        [X(0.65), Y(0.02)],
        [X(0.65), Y(0.75)],
        [X(0.5), Y(0.92)],
        [X(0.15), Y(0.92)],
      ]);
      break;
    case '+':
      line(ctx, X(0.5), Y(0.15), X(0.5), Y(0.85));
      line(ctx, X(0.15), Y(0.5), X(0.85), Y(0.5));
      break;
    case 'O':
      ctx.beginPath();
      ctx.ellipse(X(0.5), Y(0.5), w * 0.34, h * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'E':
      line(ctx, X(0.15), Y(0), X(0.15), Y(1));
      line(ctx, X(0.15), Y(0.02), X(0.9), Y(0.02));
      line(ctx, X(0.15), Y(0.5), X(0.8), Y(0.5));
      line(ctx, X(0.15), Y(0.98), X(0.9), Y(0.98));
      break;
    case 'R':
      line(ctx, X(0.15), Y(0), X(0.15), Y(1));
      line(ctx, X(0.15), Y(0.02), X(0.72), Y(0.02));
      ctx.beginPath();
      ctx.arc(X(0.5), Y(0.27), w * 0.3, -1.2, 1.2);
      ctx.stroke();
      line(ctx, X(0.15), Y(0.52), X(0.68), Y(0.52));
      line(ctx, X(0.55), Y(0.52), X(0.95), Y(1));
      break;
    default:
      break;
  }
}

/* ---------- chess pieces (outline primitives, unit u = s/100) ---------- */

function polyFill(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<readonly [number, number]>,
  close = true,
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function circleFill(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBase(ctx: CanvasRenderingContext2D, u: number, inverted = false): void {
  const draw = inverted ? polyFill : poly;
  draw(
    ctx,
    [
      [-12 * u, 30 * u],
      [12 * u, 30 * u],
      [16 * u, 40 * u],
      [-16 * u, 40 * u],
    ],
    true,
  );
  draw(
    ctx,
    [
      [-20 * u, 40 * u],
      [20 * u, 40 * u],
      [24 * u, 48 * u],
      [-24 * u, 48 * u],
    ],
    true,
  );
}

function drawChess(
  ctx: CanvasRenderingContext2D,
  piece: number,
  s: number,
  inverted = false,
): void {
  // Back-face mode: same paths, closed silhouettes filled (outline→filled).
  // Front faces stay outline-only; fills are used for chess backs only.
  const u = s / 100;
  if (inverted) ctx.fillStyle = ctx.strokeStyle as string;
  const dot = inverted ? circleFill : circle;
  const solid = inverted ? polyFill : poly;
  switch (piece) {
    case 0: // pawn
      dot(ctx, 0, -30 * u, 11 * u);
      line(ctx, -6 * u, -18 * u, -9 * u, 30 * u);
      line(ctx, 6 * u, -18 * u, 9 * u, 30 * u);
      line(ctx, -12 * u, -14 * u, 12 * u, -14 * u);
      drawBase(ctx, u, inverted);
      break;
    case 1: // rook
      solid(
        ctx,
        [
          [-18 * u, -30 * u],
          [-18 * u, -48 * u],
          [-10 * u, -48 * u],
          [-10 * u, -38 * u],
          [-4 * u, -38 * u],
          [-4 * u, -48 * u],
          [4 * u, -48 * u],
          [4 * u, -38 * u],
          [10 * u, -38 * u],
          [10 * u, -48 * u],
          [18 * u, -48 * u],
          [18 * u, -30 * u],
        ],
        true,
      );
      line(ctx, -18 * u, -30 * u, -14 * u, -22 * u);
      line(ctx, 18 * u, -30 * u, 14 * u, -22 * u);
      line(ctx, -14 * u, -22 * u, -10 * u, 30 * u);
      line(ctx, 14 * u, -22 * u, 10 * u, 30 * u);
      drawBase(ctx, u, inverted);
      break;
    case 2: // bishop
      dot(ctx, 0, -46 * u, 4 * u);
      if (inverted) {
        ctx.beginPath();
        ctx.moveTo(0, -42 * u);
        ctx.lineTo(-13 * u, -12 * u);
        ctx.arc(0, -12 * u, 13 * u, Math.PI, 0);
        ctx.lineTo(0, -42 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -42 * u);
        ctx.lineTo(-13 * u, -12 * u);
        ctx.arc(0, -12 * u, 13 * u, Math.PI, 0);
        ctx.lineTo(0, -42 * u);
        ctx.stroke();
      }
      line(ctx, 0, -34 * u, 0, -20 * u);
      line(ctx, -5 * u, -4 * u, -8 * u, 30 * u);
      line(ctx, 5 * u, -4 * u, 8 * u, 30 * u);
      drawBase(ctx, u, inverted);
      break;
    case 3: // knight — angular horse head facing left
      solid(
        ctx,
        [
          [10 * u, 34 * u],
          [7 * u, 10 * u],
          [-3 * u, -4 * u],
          [-20 * u, 0 * u],
          [-24 * u, -8 * u],
          [-10 * u, -20 * u],
          [-13 * u, -32 * u],
          [-6 * u, -25 * u],
          [-2 * u, -38 * u],
          [3 * u, -25 * u],
          [11 * u, -12 * u],
          [15 * u, 6 * u],
          [18 * u, 34 * u],
        ],
        true,
      );
      // Eye: outline on the front, filled dot on the back.
      if (inverted) circleFill(ctx, -11 * u, -13 * u, 1.8 * u);
      else circle(ctx, -11 * u, -13 * u, 1.8 * u);
      drawBase(ctx, u, inverted);
      break;
    case 4: // queen
      solid(
        ctx,
        [
          [-20 * u, -20 * u],
          [-16 * u, -40 * u],
          [-8 * u, -24 * u],
          [0, -44 * u],
          [8 * u, -24 * u],
          [16 * u, -40 * u],
          [20 * u, -20 * u],
        ],
        true,
      );
      dot(ctx, -16 * u, -42 * u, 2.5 * u);
      dot(ctx, 0, -46 * u, 2.5 * u);
      dot(ctx, 16 * u, -42 * u, 2.5 * u);
      line(ctx, -20 * u, -20 * u, 20 * u, -20 * u);
      line(ctx, -20 * u, -20 * u, -12 * u, 30 * u);
      line(ctx, 20 * u, -20 * u, 12 * u, 30 * u);
      drawBase(ctx, u, inverted);
      break;
    default: // king
      line(ctx, 0, -52 * u, 0, -38 * u);
      line(ctx, -5 * u, -47 * u, 5 * u, -47 * u);
      solid(
        ctx,
        [
          [-18 * u, -18 * u],
          [-14 * u, -36 * u],
          [-7 * u, -22 * u],
          [0, -36 * u],
          [7 * u, -22 * u],
          [14 * u, -36 * u],
          [18 * u, -18 * u],
        ],
        true,
      );
      dot(ctx, -14 * u, -38 * u, 2.5 * u);
      dot(ctx, 14 * u, -38 * u, 2.5 * u);
      line(ctx, -18 * u, -18 * u, 18 * u, -18 * u);
      line(ctx, -18 * u, -18 * u, -12 * u, 30 * u);
      line(ctx, 18 * u, -18 * u, 12 * u, 30 * u);
      drawBase(ctx, u, inverted);
      break;
  }
}

/* ---------- cards ---------- */

function drawCardShell(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.09);
  ctx.stroke();
}

function drawSuit(
  ctx: CanvasRenderingContext2D,
  suit: number,
  cx: number,
  cy: number,
  r: number,
): void {
  switch (suit) {
    case 0: // diamond
      poly(ctx, [[cx, cy - r], [cx + r * 0.7, cy], [cx, cy + r], [cx - r * 0.7, cy]], true);
      break;
    case 1: // circle
      circle(ctx, cx, cy, r * 0.8);
      break;
    case 2: // triangle
      poly(ctx, [[cx, cy - r], [cx + r * 0.9, cy + r * 0.7], [cx - r * 0.9, cy + r * 0.7]], true);
      break;
    default: // square
      ctx.strokeRect(cx - r * 0.7, cy - r * 0.7, r * 1.4, r * 1.4);
      break;
  }
}

const BLUFF_RANKS = ['A', 'K', 'Q', 'J', '10'] as const;

function drawBluff(
  ctx: CanvasRenderingContext2D,
  rank: number,
  suit: number,
  s: number,
): void {
  const w = s * 0.68;
  const h = s;
  drawCardShell(ctx, w, h);
  const rankText = BLUFF_RANKS[rank % BLUFF_RANKS.length];
  const gx = -w / 2 + w * 0.1;
  const gy = -h / 2 + h * 0.07;
  const gh = h * 0.15;
  const gw = gh * 0.62;
  if (rankText === '10') {
    drawGlyph(ctx, '1', gx, gy, gw, gh);
    drawGlyph(ctx, '0', gx + gw * 1.15, gy, gw, gh);
  } else {
    drawGlyph(ctx, rankText, gx, gy, gw, gh);
  }
  drawSuit(ctx, suit, 0, h * 0.12, h * 0.16);
}

function drawReverse(ctx: CanvasRenderingContext2D, s: number): void {
  const r = s * 0.16;
  for (const a0 of [0, Math.PI]) {
    const a1 = a0 + Math.PI - 0.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0 + 0.4, a1);
    ctx.stroke();
    const px = Math.cos(a1) * r;
    const py = Math.sin(a1) * r;
    const ta = a1 + Math.PI / 2;
    const hl = s * 0.05;
    line(ctx, px, py, px - Math.cos(ta - 0.5) * hl, py - Math.sin(ta - 0.5) * hl);
    line(ctx, px, py, px - Math.cos(ta + 0.5) * hl, py - Math.sin(ta + 0.5) * hl);
  }
}

function drawUno(
  ctx: CanvasRenderingContext2D,
  face: number,
  s: number,
  shellColor: string,
): void {
  const w = s * 0.68;
  const h = s;
  // Only the outer outline carries the colour; everything inside the
  // card (oval, numerals, "+2", arrows) is drawn in white.
  ctx.strokeStyle = shellColor;
  drawCardShell(ctx, w, h);
  ctx.strokeStyle = WHITE;
  // Tilted inner oval (generic — no logo or official artwork).
  ctx.save();
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.3, h * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  if (face <= 9) {
    const gh = h * 0.26;
    drawGlyph(ctx, String(face), -((gh * 0.62) / 2), -gh / 2, gh * 0.62, gh);
  } else if (face === 10) {
    // "+2"
    const gh = h * 0.2;
    const gw = gh * 0.62;
    drawGlyph(ctx, '+', -gw * 1.15, -gh / 2, gw, gh);
    drawGlyph(ctx, '2', gw * 0.15, -gh / 2, gw, gh);
  } else {
    drawReverse(ctx, s);
  }
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const k = 0.25;
  poly(
    ctx,
    [
      [cx, cy - r],
      [cx + r * k, cy - r * k],
      [cx + r, cy],
      [cx + r * k, cy + r * k],
      [cx, cy + r],
      [cx - r * k, cy + r * k],
      [cx - r, cy],
      [cx - r * k, cy - r * k],
    ],
    true,
  );
}

/*
 * Joker — card-local coordinates only (fractions of w/h, origin at the
 * card centre) so the figure scales and rotates cleanly with its frame.
 * Same 0.68s × s shell and corner radius as the other cards; outer shell
 * in the card's base colour (white, pink for accent slots), thin red inner
 * frame inset 8%. Corner marks (star + "J") top-left, mirrored 180° at
 * bottom-right. Centred symmetric jester (hat with bells, face, collar).
 *
 * Bounding-box proof (half-extents: outer ±0.50w/±0.50h,
 * inner ±0.42w/±0.42h, jester allowance ±0.36w/±0.36h after 6% padding):
 * - TL mark: star at (-0.34w,-0.34h) r=0.035w → x[-0.375,-0.305]w,
 *   y[-0.364,-0.316]h; "J" box x[-0.29,-0.24]w y[-0.365,-0.295]h;
 *   union x[-0.375,-0.24]w y[-0.365,-0.295]h — inside inner with margin.
 *   BR is the same rotated 180° → x[0.24,0.375]w y[0.295,0.365]h.
 * - Face ellipse c=(0,0.06h) rx=0.10w ry=0.11h → x±0.10w y[-0.05,0.17]h.
 * - Hat tips (±0.22w,-0.28h), bells r=0.022h → worst x±0.252w,
 *   worst y -0.28h. Hat bases (±0.09w,0.00h).
 * - Collar x±0.20w y[0.17,0.30]h.
 * - Jester union x±0.252w y[-0.28,0.30]h < ±0.36w/±0.36h ✓ and
 *   well inside the outer edge (±0.50) — no stroke crosses the card edge
 *   (lineWidth ~1px « remaining margin).
 */
function drawJokerCornerMark(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  drawStar(ctx, -0.34 * w, -0.34 * h, 0.035 * w);
  drawGlyph(ctx, 'J', -0.29 * w, -0.365 * h, 0.05 * w, 0.07 * h);
}

function drawJoker(ctx: CanvasRenderingContext2D, s: number, base: string): void {
  const w = s * 0.68;
  const h = s;
  ctx.strokeStyle = base;
  drawCardShell(ctx, w, h);
  // Inner frame: exactly 8% inset on every side.
  ctx.strokeStyle = UNO_RED;
  roundRectPath(
    ctx,
    -w / 2 + w * 0.08,
    -h / 2 + h * 0.08,
    w * 0.84,
    h * 0.84,
    Math.min(w, h) * 0.02,
  );
  ctx.stroke();
  // Corner marks in the base colour.
  ctx.strokeStyle = base;
  drawJokerCornerMark(ctx, w, h);
  ctx.save();
  ctx.rotate(Math.PI);
  drawJokerCornerMark(ctx, w, h);
  ctx.restore();

  // Centred symmetric jester (x = 0 axis). Left half red, right half base —
  // geometry is mirrored; only the stroke colour differs per side.
  const red = UNO_RED;
  const faceY = 0.06 * h;
  const rx = 0.1 * w;
  const ry = 0.11 * h;

  ctx.strokeStyle = base;
  ctx.beginPath();
  ctx.ellipse(0, faceY, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 0, faceY - ry, 0, faceY + ry);
  const eyeY = faceY - ry * 0.15;
  line(ctx, -rx * 0.55, eyeY, -rx * 0.15, eyeY - ry * 0.08);
  line(ctx, rx * 0.15, eyeY - ry * 0.08, rx * 0.55, eyeY);
  circle(ctx, -rx * 0.32, eyeY + ry * 0.08, h * 0.008);
  circle(ctx, rx * 0.32, eyeY + ry * 0.08, h * 0.008);
  line(ctx, 0, faceY + ry * 0.05, 0, faceY + ry * 0.22);
  ctx.beginPath();
  ctx.moveTo(-rx * 0.5, faceY + ry * 0.42);
  ctx.quadraticCurveTo(0, faceY + ry * 0.72, rx * 0.5, faceY + ry * 0.42);
  ctx.stroke();

  // Hat: centre dip above the face, drooping tips with bells.
  const dipY = -0.06 * h;
  const tipY = -0.28 * h;
  const tipX = 0.22 * w;
  const bellR = 0.022 * h;
  ctx.strokeStyle = red;
  ctx.beginPath();
  ctx.moveTo(0, dipY);
  ctx.quadraticCurveTo(-tipX * 0.7, dipY - h * 0.05, -tipX, tipY);
  ctx.quadraticCurveTo(-tipX * 0.6, tipY + h * 0.06, -0.09 * w, 0);
  ctx.lineTo(0, dipY);
  ctx.stroke();
  circle(ctx, -tipX, tipY + h * 0.025, bellR);
  ctx.strokeStyle = base;
  ctx.beginPath();
  ctx.moveTo(0, dipY);
  ctx.quadraticCurveTo(tipX * 0.7, dipY - h * 0.05, tipX, tipY);
  ctx.quadraticCurveTo(tipX * 0.6, tipY + h * 0.06, 0.09 * w, 0);
  ctx.lineTo(0, dipY);
  ctx.stroke();
  circle(ctx, tipX, tipY + h * 0.025, bellR);

  // Ruff collar: jagged, mirrored about x = 0.
  const chinY = 0.17 * h;
  const spikeY = 0.3 * h;
  const valleyY = 0.22 * h;
  ctx.strokeStyle = red;
  poly(ctx, [
    [-0.07 * w, chinY],
    [-0.2 * w, 0.27 * h],
    [-0.1 * w, valleyY],
    [0, spikeY],
    [0, chinY],
  ]);
  ctx.strokeStyle = base;
  poly(ctx, [
    [0, chinY],
    [0, spikeY],
    [0.1 * w, valleyY],
    [0.2 * w, 0.27 * h],
    [0.07 * w, chinY],
  ]);
}

/*
 * Ornate card back for bluff / joker — ORIGINAL design, canvas paths
 * only (no image files). Same interior for both kinds (UNO draws its
 * front face on both sides instead); the outer shell
 * is NOT baked here so the caller can stroke it per frame in the card's own
 * front colour (white / accent pink / UNO palette) with the front's thin
 * width. All coordinates below are card-local, origin at the card centre,
 * x ∈ ±w/2, y ∈ ±h/2. All radii use m = min(w, h) so the medallion stays
 * circular on UNO proportions. Point symmetry: drawBackHalf() paints the
 * upper half once; the caller replays it rotated 180° for the lower half.
 */
const BACK_BLUE = '#a9cfe6';
const BACK_BG = '#0a0a0a';

/* Pointed leaf (vesica): two quadratics, stroked, no fill. */
function backLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  len: number,
  wid: number,
): void {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const px = -dy;
  const py = dx;
  const tipX = cx + (dx * len) / 2;
  const tipY = cy + (dy * len) / 2;
  const baseX = cx - (dx * len) / 2;
  const baseY = cy - (dy * len) / 2;
  const c1X = cx + (px * wid) / 2 + dx * len * 0.1;
  const c1Y = cy + (py * wid) / 2 + dy * len * 0.1;
  const c2X = cx - (px * wid) / 2 + dx * len * 0.1;
  const c2Y = cy - (py * wid) / 2 + dy * len * 0.1;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(c1X, c1Y, tipX, tipY);
  ctx.quadraticCurveTo(c2X, c2Y, baseX, baseY);
  ctx.stroke();
}

/* Spiral scroll: short archimedean polyline, stroked. */
function backScroll(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rMax: number,
  phase: number,
): void {
  const turns = 1.5;
  const steps = 24;
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * turns * Math.PI * 2;
    const r = rMax * (0.15 + 0.85 * (i / steps));
    const x = cx + r * Math.cos(t + phase);
    const y = cy + r * Math.sin(t + phase);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/* Six-point star outline (12 alternating vertices). */
function backSixStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < 12; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

/* Dotted inner border: small square dots, 7% inset per side. */
function backDottedBorder(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const x0 = -w / 2 + 0.07 * w;
  const x1 = w / 2 - 0.07 * w;
  const y0 = -h / 2 + 0.07 * h;
  const y1 = h / 2 - 0.07 * h;
  const dot = Math.max(0.018 * w, 1);
  const pitch = Math.max(0.035 * w, dot + 2);
  const prevFill = ctx.fillStyle as string;
  ctx.fillStyle = BACK_BLUE;
  const lx = x1 - x0;
  const nx = Math.max(2, Math.round(lx / pitch) + 1);
  for (let i = 0; i < nx; i += 1) {
    const x = x0 + (lx * i) / (nx - 1);
    ctx.fillRect(x - dot / 2, y0 - dot / 2, dot, dot);
    ctx.fillRect(x - dot / 2, y1 - dot / 2, dot, dot);
  }
  const ly = y1 - y0;
  const ny = Math.max(2, Math.round(ly / pitch) + 1);
  for (let i = 1; i < ny - 1; i += 1) {
    const y = y0 + (ly * i) / (ny - 1);
    ctx.fillRect(x0 - dot / 2, y - dot / 2, dot, dot);
    ctx.fillRect(x1 - dot / 2, y - dot / 2, dot, dot);
  }
  ctx.fillStyle = prevFill;
}

/*
 * One half of the field (upper half, y < 0 mostly). The full field is
 * drawBackHalf() + rotate(π) + drawBackHalf(). Ribbons are half-segments
 * whose rotated copies complete two full S-bands winding opposite ways
 * around the medallion; leaves/scrolls/dots/corner motifs complete the
 * four corners and ribbon stations by the same rotation.
 */
function drawBackHalf(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  m: number,
  pink: string,
): void {
  const blue = BACK_BLUE;
  const ribbonW = Math.max(0.03 * w, 1);
  const detailW = Math.max(0.015 * w, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Pink ribbon half: left edge → over the top of the ring → right edge.
  ctx.strokeStyle = pink;
  ctx.lineWidth = ribbonW;
  ctx.beginPath();
  ctx.moveTo(-0.4 * w, -0.32 * h);
  ctx.bezierCurveTo(-0.12 * w, -0.3 * h, -0.22 * w, -0.1 * h, 0, -0.14 * h);
  ctx.bezierCurveTo(0.18 * w, -0.18 * h, 0.22 * w, -0.1 * h, 0.4 * w, -0.14 * h);
  ctx.stroke();
  // Light-blue ribbon half: opposite S-curvature in the same upper half.
  ctx.strokeStyle = blue;
  ctx.lineWidth = ribbonW;
  ctx.beginPath();
  ctx.moveTo(-0.4 * w, -0.08 * h);
  ctx.bezierCurveTo(-0.2 * w, -0.06 * h, -0.1 * w, -0.24 * h, 0, -0.22 * h);
  ctx.bezierCurveTo(0.12 * w, -0.2 * h, 0.2 * w, -0.3 * h, 0.4 * w, -0.3 * h);
  ctx.stroke();

  // Leaves (pink) along the ribbons + top corners aimed at the centre.
  ctx.strokeStyle = pink;
  ctx.lineWidth = detailW;
  backLeaf(ctx, -0.22 * w, -0.2 * h, -0.5, 0.1 * h, 0.035 * w);
  backLeaf(ctx, 0.22 * w, -0.16 * h, Math.PI - 0.6, 0.1 * h, 0.035 * w);
  backLeaf(ctx, -0.3 * w, -0.34 * h, Math.atan2(0.34 * h, 0.3 * w), 0.09 * h, 0.032 * w);
  backLeaf(ctx, 0.3 * w, -0.35 * h, Math.atan2(0.35 * h, -0.3 * w), 0.09 * h, 0.032 * w);

  // Scrolls (light blue) between leaves + inside top corners.
  ctx.strokeStyle = blue;
  ctx.lineWidth = detailW;
  backScroll(ctx, -0.08 * w, -0.26 * h, 0.05 * m, 0.4);
  backScroll(ctx, 0.12 * w, -0.24 * h, 0.045 * m, 2.4);
  backScroll(ctx, -0.24 * w, -0.3 * h, 0.04 * m, 1.2);
  backScroll(ctx, 0.24 * w, -0.3 * h, 0.04 * m, 4.2);

  // A few small dots (filled) in the gaps of this half.
  const prevFill = ctx.fillStyle as string;
  ctx.fillStyle = blue;
  const dotR = Math.max(0.012 * w, 0.75);
  for (const [dx, dy] of [
    [-0.3 * w, -0.15 * h],
    [0.02 * w, -0.3 * h],
    [0.32 * w, -0.22 * h],
  ] as const) {
    ctx.beginPath();
    ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = prevFill;
}

/*
 * Paint the full back interior (fill + borders + field + medallion) with
 * the origin at the card centre. No alpha is baked in — the caller blits
 * the cached tile under the same globalAlpha as front faces. Outer shell
 * is NOT painted here (caller strokes it in the card's own colour).
 */
function paintCardBackInterior(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pink: string,
): void {
  const blue = BACK_BLUE;
  const m = Math.min(w, h);
  const rRing = 0.24 * m;
  const ringW = Math.max(0.02 * w, 1);
  const detailW = Math.max(0.015 * w, 1);
  const thinW = Math.max(0.014 * w, 1);

  // 1. Near-black ground.
  roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.09);
  ctx.fillStyle = BACK_BG;
  ctx.fill();

  // 2. Dotted light-blue border at 7%, then thin solid pink just inside.
  backDottedBorder(ctx, w, h);
  ctx.strokeStyle = pink;
  ctx.lineWidth = thinW;
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
  roundRectPath(
    ctx,
    -w / 2 + w * 0.095,
    -h / 2 + h * 0.095,
    w * 0.81,
    h * 0.81,
    Math.min(w, h) * 0.02,
  );
  ctx.stroke();

  // 3. Field: one half + the same half rotated 180° about the centre.
  drawBackHalf(ctx, w, h, m, pink);
  ctx.save();
  ctx.rotate(Math.PI);
  drawBackHalf(ctx, w, h, m, pink);
  ctx.restore();

  // 4. Centre medallion on top: light-blue ring + 8 pink petals + star.
  ctx.strokeStyle = blue;
  ctx.lineWidth = ringW;
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(0, 0, rRing, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = pink;
  ctx.lineWidth = detailW;
  const petalLen = 0.7 * rRing;
  const petalWid = 0.28 * rRing;
  const petalDist = 0.46 * rRing;
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    backLeaf(ctx, Math.cos(a) * petalDist, Math.sin(a) * petalDist, a, petalLen, petalWid);
  }
  ctx.strokeStyle = blue;
  ctx.lineWidth = detailW;
  backSixStar(ctx, 0, 0, 0.2 * rRing, 0.09 * rRing);
  const prevFill = ctx.fillStyle as string;
  ctx.fillStyle = pink;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.03 * rRing, 0.75), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = prevFill;
}

/* ---------- component ---------- */

export function HeroBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  /*
   * Route-aware single instance (mounted in the root layout, persists
   * across navigations so the canvas never restarts). The main effect
   * below runs once; it reads the live route through pathRef.
   */
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  /*
   * Non-home readability: fixed host opacity off "/". Applied on route
   * change; the scroll listener below only drives opacity on "/".
   */
  useEffect(() => {
    const host = canvasRef.current?.parentElement;
    if (!host || typeof window === 'undefined') return;
    if (pathname !== '/') {
      host.style.opacity = String(NON_HOME_OPACITY);
    } else {
      host.style.opacity =
        window.scrollY > window.innerHeight * 0.5 ? String(DIM_OPACITY) : '1';
    }
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const host = canvas.parentElement;
    if (!host) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const computed = window.getComputedStyle(window.document.documentElement);
    const accent = computed.getPropertyValue('--prism-accent').trim() || '#ff0080';
    const white = '#fafafa';

    const floaters = buildFloaters();
    let w = 0;
    let h = 0;
    let curDpr = 1;

    /*
     * Ornate-back tile cache: one offscreen canvas per quantized card size.
     * Same interior for Bluff / joker (UNO shows its front on both sides),
     * so the key is size only — never variant, suit, colour, hover,
     * rotation or alpha.
     * Tiles are opaque (no alpha baked); the caller blits them under the
     * same globalAlpha as front faces so the back is never brighter.
     * Cleared on resize / devicePixelRatio change; rebuilt lazily on miss
     * so the rAF loop never does per-frame path drawing for the back.
     */
    const backCache = new Map<string, HTMLCanvasElement>();

    function getBackTile(cw: number, ch: number): HTMLCanvasElement {
      const key = `${Math.round(cw)}x${Math.round(ch)}`;
      const hit = backCache.get(key);
      if (hit) return hit;
      const tile = window.document.createElement('canvas');
      tile.width = Math.max(1, Math.round(cw * curDpr));
      tile.height = Math.max(1, Math.round(ch * curDpr));
      const b = tile.getContext('2d');
      if (b) {
        b.scale(curDpr, curDpr);
        b.translate(cw / 2, ch / 2);
        paintCardBackInterior(b, cw, ch, accent);
      }
      if (backCache.size > 48) backCache.clear();
      backCache.set(key, tile);
      return tile;
    }

    const resize = (): void => {
      // Full-window layer: canvas matches the viewport, never any container.
      w = Math.max(0, window.innerWidth);
      h = Math.max(0, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, w > 1920 ? 1.5 : 2);
      if (dpr !== curDpr) curDpr = dpr;
      // Card pixel sizes depend on the viewport + dpr: drop stale tiles.
      // Rebuild is lazy on the next face-down draw (no per-frame cost).
      backCache.clear();
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    window.addEventListener('resize', resize);

    // ---------- hover + click-to-flip (window-level; canvas stays
    // pointer-events:none at z-index -1 and never receives events) ----------
    const HIT_PAD = 8; // extra px around each shape's box
    const HOVER_SCALE = 1.15;
    const FLIP_SECONDS = 0.5;
    let hovered: Floater | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let pointerDirty = false;
    const hoverCapable =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover)').matches;

    /* Home keeps its exact current behaviour. Off home, forms, labels
       and every content box/panel are also ignored so shapes behind
       content never react; clicks on empty page background still flip. */
    const HOME_IGNORE =
      'a,button,input,select,textarea,[role="button"],nav,[data-card],.game-card,.card,article';
    const PAGE_IGNORE = `${HOME_IGNORE},form,label,header,footer,section,ol,ul,li,dl,dt,dd`;

    function shouldIgnore(target: EventTarget | null): boolean {
      const el = target as HTMLElement | null;
      if (!el || typeof el.closest !== 'function') return false;
      const list = pathRef.current === '/' ? HOME_IGNORE : PAGE_IGNORE;
      return el.closest(list) !== null;
    }

    function hitTest(px: number, py: number): Floater | null {
      const active = w < MOBILE_BREAKPOINT ? MOBILE_OBJECTS : MAX_OBJECTS;
      const minDim = Math.min(w, h);
      // Topmost wins: floaters render 0…active-1, so test in reverse.
      for (let i = active - 1; i >= 0; i -= 1) {
        const f = floaters[i];
        const s = f.sizeFrac * minDim;
        if (s < 4) continue;
        const cx = f.nx * w;
        const cy = f.ny * h;
        const dx = px - cx;
        const dy = py - cy;
        // Rotate the pointer into the shape's local (unrotated) space.
        const c = Math.cos(-f.rot);
        const sn = Math.sin(-f.rot);
        const lx = dx * c - dy * sn;
        const ly = dx * sn + dy * c;
        let hw: number;
        let hh: number;
        if (f.kind === 'chess') {
          // Chess spans ±0.24s wide, -0.52s…+0.48s tall (u = s/100).
          hw = 0.28 * s * f.hoverS + HIT_PAD;
          hh = 0.52 * s * f.hoverS + HIT_PAD;
        } else {
          // Cards share the 0.68s × s shell.
          hw = 0.34 * s * f.hoverS + HIT_PAD;
          hh = 0.5 * s * f.hoverS + HIT_PAD;
        }
        if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) return f;
      }
      return null;
    }

    const drawFloater = (f: Floater): void => {
      const s = f.sizeFrac * Math.min(w, h);
      if (s < 4) return;
      // Countdown digit dim band is home-only.
      const inBand =
        pathRef.current === '/' && f.ny > BAND_TOP && f.ny < BAND_BOTTOM;
      ctx.save();
      ctx.translate(f.nx * w, f.ny * h);
      ctx.rotate(f.rot);
      // Ambient vertical-axis flip (2D scaleX only); a manual click-flip
      // overrides it with a 1→0→1 squeeze that swaps faces at the midpoint.
      let scaleX: number;
      if (f.flipP !== null) scaleX = Math.abs(Math.cos(Math.PI * f.flipP));
      else scaleX = Math.cos(f.flip);
      // UNO cards show the same face on both sides: draw unmirrored in
      // both halves so numerals/symbols never read reversed. The squeeze
      // to 0 and back still makes the turn visible. All other kinds keep
      // the signed scale (their backs differ from their fronts).
      const drawScaleX = f.kind === 'uno' ? Math.abs(scaleX) : scaleX;
      ctx.scale(drawScaleX * f.hoverS, f.hoverS);
      // Intro burst adds up to +0.15 alpha, decaying on the same curve.
      const boost = 0.15 * ((energy - 1) / 4);
      const hoverBoost = f.bright * 0.25;
      ctx.globalAlpha = Math.min(1, (f.alpha + boost) * (inBand ? 0.4 : 1) + hoverBoost);
      // UNO cards carry their palette colour; everything else stays
      // white, or pink for the accent / pink-joker slots.
      if (f.kind === 'uno') ctx.strokeStyle = f.color;
      else ctx.strokeStyle = f.accent ? accent : white;
      ctx.lineWidth = 1 + f.depth * 0.5;
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      if (f.kind === 'chess') {
        drawChess(ctx, f.variant, s, f.faceDown);
      } else if (f.kind === 'uno') {
        // Same drawing face-down as face-up (coloured shell, oval,
        // numeral/symbol, colours, alpha). faceDown still toggles at the
        // flip midpoint so a flipped card flips again on the next click.
        drawUno(ctx, f.variant, s, f.color);
      } else if (f.faceDown) {
        // Ornate back for Bluff / joker only: blit the cached tile (no
        // per-frame path drawing), then stroke the thin outer shell in
        // the card's own front colour so it stays visible on black.
        // globalAlpha + hover scale already apply, so brightness matches.
        const cw = s * 0.68;
        ctx.drawImage(getBackTile(cw, s), -cw / 2, -s / 2, cw, s);
        drawCardShell(ctx, cw, s);
      } else if (f.kind === 'bluff') drawBluff(ctx, f.variant, f.suit, s);
      else drawJoker(ctx, s, f.accent ? accent : white);
      ctx.restore();
    };

    const render = (): void => {
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);
      const active = w < MOBILE_BREAKPOINT ? MOBILE_OBJECTS : MAX_OBJECTS;
      for (let i = 0; i < active; i += 1) drawFloater(floaters[i]);
    };

    const step = (f: Floater, dt: number): void => {
      const isHover = f === hovered;
      if (!isHover) {
        f.nx += f.vx * dt;
        f.ny += f.vy * dt;
        // Wrap just outside the window edges (margin ≈ one shape size).
        const s = f.sizeFrac * Math.min(w, h);
        const mx = w > 0 ? s / w : 0;
        const my = h > 0 ? s / h : 0;
        if (f.nx < -mx) f.nx += 1 + mx * 2;
        else if (f.nx > 1 + mx) f.nx -= 1 + mx * 2;
        if (f.ny < -my) f.ny += 1 + my * 2;
        else if (f.ny > 1 + my) f.ny -= 1 + my * 2;
      }
      // Hover ease toward ~1.15x + brighter; eases back on leave.
      const k = Math.min(1, dt * 10);
      f.hoverS += (f.hoverT - f.hoverS) * k;
      const brightT = f.hoverT > 1 ? 1 : 0;
      f.bright += (brightT - f.bright) * k;
      if (f.flipP !== null) {
        // Manual 500ms flip: suspend the ambient flip while it runs.
        const prev = f.flipP;
        f.flipP += dt / FLIP_SECONDS;
        if (prev < 0.5 && f.flipP >= 0.5) f.faceDown = !f.faceDown;
        if (f.flipP >= 1) f.flipP = null;
      } else {
        f.rot += f.rotSpeed * dt;
        f.flip += f.flipSpeed * dt;
      }
    };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let running = true;
    let last = window.performance.now();
    // Intro burst energy: 5 at the flash peak, decaying back to 1 over
    // ~1.4s. Scales drift/rotation/flip plus a small alpha boost.
    let energy = 1;

    const loop = (now: number): void => {
      if (!running) return;
      if (window.document.hidden) {
        last = now;
        raf = window.requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      if (energy > 1) {
        energy = 1 + (energy - 1) * Math.exp(-dt / 0.35);
        if (energy < 1.02) energy = 1;
      }
      // Throttled hover hit-test: pointermove only stores coords.
      if (pointerDirty && !mq.matches && hoverCapable) {
        pointerDirty = false;
        const hit = hitTest(pointerX, pointerY);
        if (hit !== hovered) {
          if (hovered) hovered.hoverT = 1;
          hovered = hit;
          if (hovered) hovered.hoverT = HOVER_SCALE;
        }
      } else {
        pointerDirty = false;
      }
      const active = w < MOBILE_BREAKPOINT ? MOBILE_OBJECTS : MAX_OBJECTS;
      for (let i = 0; i < active; i += 1) step(floaters[i], dt * energy);
      render();
      raf = window.requestAnimationFrame(loop);
    };

    const onVisibility = (): void => {
      last = window.performance.now();
    };
    const onMqChange = (e: MediaQueryListEvent): void => {
      if (e.matches) {
        running = false;
        window.cancelAnimationFrame(raf);
        if (hovered) {
          hovered.hoverT = 1;
          hovered.hoverS = 1;
          hovered.bright = 0;
          hovered = null;
        }
        render();
      } else if (!running) {
        running = true;
        last = window.performance.now();
        raf = window.requestAnimationFrame(loop);
      }
    };

    // Window-level pointer handlers: the canvas itself stays
    // pointer-events:none, so it never blocks clicks on content.
    // Never preventDefault; never blocks text selection.
    const onPointerMove = (e: PointerEvent): void => {
      if (mq.matches || !hoverCapable) return;
      if (shouldIgnore(e.target)) {
        if (hovered) {
          hovered.hoverT = 1;
          hovered = null;
        }
        pointerDirty = false;
        return;
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerDirty = true;
    };
    const onClick = (e: MouseEvent): void => {
      if (shouldIgnore(e.target)) return;
      const hit = hitTest(e.clientX, e.clientY);
      if (!hit) return;
      if (mq.matches) {
        // Reduced motion: instant face swap, no spin or scale.
        hit.faceDown = !hit.faceDown;
        render();
        return;
      }
      // On touch there is no hover; a tap flips.
      if (hit.flipP !== null) return;
      hit.flipP = 0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);

    window.document.addEventListener('visibilitychange', onVisibility);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onMqChange);
    }

    // Intro flash peak: shapes briefly speed up, then settle. Ignored
    // under prefers-reduced-motion.
    const onBurst = (): void => {
      if (mq.matches) return;
      energy = 5;
    };
    window.addEventListener('tt:intro-burst', onBurst);

    // Home-only readability dim: past about half the hero height the
    // canvas drops to 0.5. Off home the 0.7 opacity is owned by the
    // route effect above; this listener leaves it alone. Opacity only
    // (no parallax), passive listener throttled with rAF.
    let scrollTicking = false;
    const onScroll = (): void => {
      if (pathRef.current !== '/') return;
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        host.style.opacity =
          window.scrollY > window.innerHeight * 0.5
            ? String(DIM_OPACITY)
            : '1';
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    if (mq.matches) {
      // Reduced motion: one static frame, no loop.
      running = false;
      render();
    } else {
      raf = window.requestAnimationFrame(loop);
    }

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('tt:intro-burst', onBurst);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.document.removeEventListener('visibilitychange', onVisibility);
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onMqChange);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        // Negative z-index: behind ALL page content. The homepage keeps
        // non-positioned text (section labels, marquee glyphs, footer),
        // which paints below any positioned z-index: 0 layer — so z 0
        // would draw outlines over that text. At z -1 the canvas stays
        // above the html/body black background (root background paints
        // first; .main is transparent and creates no stacking context)
        // and below every positioned or non-positioned descendant.
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: -1,
        pointerEvents: 'none',
        opacity: 1,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  );
}
