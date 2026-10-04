'use client';

import { useEffect, useRef } from 'react';

/*
 * HeroBackdrop — approved hero-only exception (see AGENTS.md).
 * Fixed full-window 2D canvas behind every homepage section: slowly
 * drifting thin-outlined chess pieces, Bluff playing cards, UNO-style
 * cards (coloured outer outlines, white interiors) and jokers in the
 * white/pink + UNO palette.
 * Constraints: outline-only (1–1.5px), no gradients/glow/blur/shadows,
 * no fonts/emoji/images/libraries, no mouse/scroll parallax, ~30 objects
 * desktop / 16 under 640px, depth via size/opacity/speed only, central
 * countdown band dimmed ×0.4, canvas dimmed to 0.5 past half the hero,
 * rAF loop with DPR cap (1.5 above 1920px) + resize handling,
 * paused when hidden, one static frame on prefers-reduced-motion.
 * Listens for the Intro's "tt:intro-burst" event: energy ×5 decaying
 * back to 1 over ~1.4s (ignored under reduced motion).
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
/* Central countdown band (normalized y) — objects here are dimmed ×0.4. */
const BAND_TOP = 0.3;
const BAND_BOTTOM = 0.72;
/* Scroll past about half the hero height dims the canvas to 0.5. */
const DIM_OPACITY = 0.5;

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

function drawBase(ctx: CanvasRenderingContext2D, u: number): void {
  poly(
    ctx,
    [
      [-12 * u, 30 * u],
      [12 * u, 30 * u],
      [16 * u, 40 * u],
      [-16 * u, 40 * u],
    ],
    true,
  );
  poly(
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

function drawChess(ctx: CanvasRenderingContext2D, piece: number, s: number): void {
  const u = s / 100;
  switch (piece) {
    case 0: // pawn
      circle(ctx, 0, -30 * u, 11 * u);
      line(ctx, -6 * u, -18 * u, -9 * u, 30 * u);
      line(ctx, 6 * u, -18 * u, 9 * u, 30 * u);
      line(ctx, -12 * u, -14 * u, 12 * u, -14 * u);
      drawBase(ctx, u);
      break;
    case 1: // rook
      poly(ctx, [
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
      ]);
      line(ctx, -18 * u, -30 * u, -14 * u, -22 * u);
      line(ctx, 18 * u, -30 * u, 14 * u, -22 * u);
      line(ctx, -14 * u, -22 * u, -10 * u, 30 * u);
      line(ctx, 14 * u, -22 * u, 10 * u, 30 * u);
      drawBase(ctx, u);
      break;
    case 2: // bishop
      circle(ctx, 0, -46 * u, 4 * u);
      ctx.beginPath();
      ctx.moveTo(0, -42 * u);
      ctx.lineTo(-13 * u, -12 * u);
      ctx.arc(0, -12 * u, 13 * u, Math.PI, 0);
      ctx.lineTo(0, -42 * u);
      ctx.stroke();
      line(ctx, 0, -34 * u, 0, -20 * u);
      line(ctx, -5 * u, -4 * u, -8 * u, 30 * u);
      line(ctx, 5 * u, -4 * u, 8 * u, 30 * u);
      drawBase(ctx, u);
      break;
    case 3: // knight — angular horse head facing left
      poly(ctx, [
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
      ]);
      circle(ctx, -11 * u, -13 * u, 1.8 * u); // eye (outline)
      drawBase(ctx, u);
      break;
    case 4: // queen
      poly(ctx, [
        [-20 * u, -20 * u],
        [-16 * u, -40 * u],
        [-8 * u, -24 * u],
        [0, -44 * u],
        [8 * u, -24 * u],
        [16 * u, -40 * u],
        [20 * u, -20 * u],
      ]);
      circle(ctx, -16 * u, -42 * u, 2.5 * u);
      circle(ctx, 0, -46 * u, 2.5 * u);
      circle(ctx, 16 * u, -42 * u, 2.5 * u);
      line(ctx, -20 * u, -20 * u, 20 * u, -20 * u);
      line(ctx, -20 * u, -20 * u, -12 * u, 30 * u);
      line(ctx, 20 * u, -20 * u, 12 * u, 30 * u);
      drawBase(ctx, u);
      break;
    default: // king
      line(ctx, 0, -52 * u, 0, -38 * u);
      line(ctx, -5 * u, -47 * u, 5 * u, -47 * u);
      poly(ctx, [
        [-18 * u, -18 * u],
        [-14 * u, -36 * u],
        [-7 * u, -22 * u],
        [0, -36 * u],
        [7 * u, -22 * u],
        [14 * u, -36 * u],
        [18 * u, -18 * u],
      ]);
      circle(ctx, -14 * u, -38 * u, 2.5 * u);
      circle(ctx, 14 * u, -38 * u, 2.5 * u);
      line(ctx, -18 * u, -18 * u, 18 * u, -18 * u);
      line(ctx, -18 * u, -18 * u, -12 * u, 30 * u);
      line(ctx, 18 * u, -18 * u, 12 * u, 30 * u);
      drawBase(ctx, u);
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

/*
 * Joker — matches the reference card: portrait shell with a thin red
 * inner frame, JOKER in small stroke glyphs along both edges, and a
 * centred two-tone jester (red left half, white/pink right half): floppy
 * hat with tip balls, white mask face, and a jagged ruff collar below.
 * Canvas primitives only (no fonts, no fills).
 */
function drawJokerWord(
  ctx: CanvasRenderingContext2D,
  word: string,
  tx: number,
  ty: number,
  rotate: number,
  gh: number,
): void {
  const gw = gh * 0.62;
  const advance = gw * 1.12;
  const totalW = word.length * advance;
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(rotate);
  for (let i = 0; i < word.length; i += 1) {
    drawGlyph(ctx, word[i], -totalW / 2 + i * advance, -gh / 2, gw, gh);
  }
  ctx.restore();
}

function drawJoker(
  ctx: CanvasRenderingContext2D,
  s: number,
  base: string,
): void {
  const w = s * 0.68;
  const h = s;
  // Outer shell in the card's base colour (white, or pink for accent).
  ctx.strokeStyle = base;
  drawCardShell(ctx, w, h);
  // Thin red inner frame, inset like the reference (clears the edge words).
  ctx.strokeStyle = UNO_RED;
  const ix0 = -w / 2 + w * 0.24;
  const ix1 = w / 2 - w * 0.1;
  const iy0 = -h / 2 + h * 0.055;
  const iy1 = h / 2 - h * 0.055;
  ctx.beginPath();
  ctx.moveTo(ix0, iy0);
  ctx.lineTo(ix1, iy0);
  ctx.lineTo(ix1, iy1);
  ctx.lineTo(ix0, iy1);
  ctx.closePath();
  ctx.stroke();
  // Edge words in the base colour (black in print, light on black bg).
  ctx.strokeStyle = base;
  const gh = h * 0.085;
  drawJokerWord(ctx, 'JOKER', -w / 2 + w * 0.13, 0, -Math.PI / 2, gh);
  drawJokerWord(ctx, 'JOKER', w / 2 - w * 0.1, 0, Math.PI / 2, gh);

  // Centred jester, shifted right to clear the left word.
  const jx = w * 0.1;
  const jy = h * 0.03;
  const rx = h * 0.085;
  const ry = h * 0.115;
  const red = UNO_RED;

  // Mask face — single base-colour outline with a centre parting line.
  ctx.strokeStyle = base;
  ctx.beginPath();
  ctx.ellipse(jx, jy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, jx, jy - ry, jx, jy + ry);
  // Eyes: angled slits, nose tick, smiling mouth.
  const eyeY = jy - ry * 0.15;
  line(ctx, jx - rx * 0.55, eyeY, jx - rx * 0.15, eyeY - ry * 0.08);
  line(ctx, jx + rx * 0.15, eyeY - ry * 0.08, jx + rx * 0.55, eyeY);
  circle(ctx, jx - rx * 0.32, eyeY + ry * 0.08, h * 0.008);
  circle(ctx, jx + rx * 0.32, eyeY + ry * 0.08, h * 0.008);
  line(ctx, jx, jy + ry * 0.05, jx, jy + ry * 0.22);
  ctx.beginPath();
  ctx.moveTo(jx - rx * 0.5, jy + ry * 0.42);
  ctx.quadraticCurveTo(jx, jy + ry * 0.72, jx + rx * 0.5, jy + ry * 0.42);
  ctx.stroke();

  // Hat — left lobe red, right lobe base. Two drooping points meeting
  // at a centre dip above the face, with a ball on each tip.
  const dipX = jx;
  const dipY = jy - ry * 0.95;
  const tipLX = jx - w * 0.4;
  const tipLY = jy - ry * 1.75;
  const tipRX = jx + w * 0.4;
  const tipRY = jy - ry * 1.75;
  const baseLX = jx - rx * 0.9;
  const baseLY = jy - ry * 0.55;
  const baseRX = jx + rx * 0.9;
  const baseRY = jy - ry * 0.55;
  ctx.strokeStyle = red;
  ctx.beginPath();
  ctx.moveTo(dipX, dipY);
  ctx.quadraticCurveTo(
    (dipX + tipLX) / 2 - w * 0.05,
    (dipY + tipLY) / 2 - h * 0.06,
    tipLX,
    tipLY,
  );
  ctx.quadraticCurveTo(
    (tipLX + baseLX) / 2 - w * 0.02,
    (tipLY + baseLY) / 2 + h * 0.02,
    baseLX,
    baseLY,
  );
  ctx.lineTo(dipX, dipY);
  ctx.stroke();
  circle(ctx, tipLX, tipLY + h * 0.025, h * 0.022);
  ctx.strokeStyle = base;
  ctx.beginPath();
  ctx.moveTo(dipX, dipY);
  ctx.quadraticCurveTo(
    (dipX + tipRX) / 2 + w * 0.05,
    (dipY + tipRY) / 2 - h * 0.06,
    tipRX,
    tipRY,
  );
  ctx.quadraticCurveTo(
    (tipRX + baseRX) / 2 + w * 0.02,
    (tipRY + baseRY) / 2 + h * 0.02,
    baseRX,
    baseRY,
  );
  ctx.lineTo(dipX, dipY);
  ctx.stroke();
  circle(ctx, tipRX, tipRY + h * 0.025, h * 0.022);

  // Ruff collar — jagged three-point ruff, left half red, right half base.
  const chinY = jy + ry * 0.98;
  const spikeY = jy + ry * 2.05;
  const valleyY = jy + ry * 1.45;
  ctx.strokeStyle = red;
  poly(
    ctx,
    [
      [jx - rx * 0.7, chinY],
      [jx - w * 0.3, spikeY * 0.82],
      [jx - w * 0.12, valleyY],
      [jx, spikeY],
      [jx, chinY],
    ],
  );
  ctx.strokeStyle = base;
  poly(
    ctx,
    [
      [jx, chinY],
      [jx, spikeY],
      [jx + w * 0.12, valleyY],
      [jx + w * 0.3, spikeY * 0.82],
      [jx + rx * 0.7, chinY],
    ],
  );
}

/* ---------- component ---------- */

export function HeroBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const resize = (): void => {
      // Full-window layer: canvas matches the viewport, never any container.
      w = Math.max(0, window.innerWidth);
      h = Math.max(0, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, w > 1920 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    window.addEventListener('resize', resize);

    const drawFloater = (f: Floater): void => {
      const s = f.sizeFrac * Math.min(w, h);
      if (s < 4) return;
      const inBand = f.ny > BAND_TOP && f.ny < BAND_BOTTOM;
      ctx.save();
      ctx.translate(f.nx * w, f.ny * h);
      ctx.rotate(f.rot);
      ctx.scale(Math.cos(f.flip), 1); // vertical-axis flip, 2D only
      // Intro burst adds up to +0.15 alpha, decaying on the same curve.
      const boost = 0.15 * ((energy - 1) / 4);
      ctx.globalAlpha = (f.alpha + boost) * (inBand ? 0.4 : 1);
      // UNO cards carry their palette colour; everything else stays
      // white, or pink for the accent / pink-joker slots.
      if (f.kind === 'uno') ctx.strokeStyle = f.color;
      else ctx.strokeStyle = f.accent ? accent : white;
      ctx.lineWidth = 1 + f.depth * 0.5;
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      if (f.kind === 'chess') drawChess(ctx, f.variant, s);
      else if (f.kind === 'bluff') drawBluff(ctx, f.variant, f.suit, s);
      else if (f.kind === 'uno') drawUno(ctx, f.variant, s, f.color);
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
      f.rot += f.rotSpeed * dt;
      f.flip += f.flipSpeed * dt;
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
      } else if (!running) {
        running = true;
        last = window.performance.now();
        raf = window.requestAnimationFrame(loop);
      }
    };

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

    // Readability below the hero: dim the canvas once scrolled past
    // about half the hero height. Opacity only (no parallax), passive
    // listener throttled with requestAnimationFrame.
    let scrollTicking = false;
    const onScroll = (): void => {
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
        // Above the hero header's opaque black background (same paint
        // level, later DOM would otherwise cover the canvas), but below
        // every foreground container — all of them carry z-index: 1 and
        // come later in the DOM, so content always stays on top.
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 1,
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
