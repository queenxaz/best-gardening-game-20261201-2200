// layout.js — every rectangle on the 1280x800 canvas, in one place.
// The renderer draws them and the input handler hit-tests them, so the two
// can never drift apart. Nothing here knows about game rules.
export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: W, h: 56 };
export const CALENDAR = { x: 0, y: 56, w: W, h: 44 };
export const LEFT_PANEL = { x: 8, y: 108, w: 192, h: 684 };
export const GARDEN = { x: 208, y: 108, w: 1064, h: 608 };
export const BOTTOM_BAR = { x: 208, y: 724, w: 1064, h: 68 };

// Six beds in a 3 x 2 grid, each bed holding 2 x 2 plots.
export const BED_COLS = 3;
export const BED_ROWS = 2;
export const PLOTS_PER_BED = 4;
export const BED_W = 336;
export const BED_H = 280;
export const BED_GAP_X = 28;
export const BED_GAP_Y = 24;
export const BED_FRAME = 10;
export const PLOT_GAP = 12;

export function bedRect(bedIndex) {
  const col = bedIndex % BED_COLS;
  const row = Math.floor(bedIndex / BED_COLS);
  return {
    x: GARDEN.x + col * (BED_W + BED_GAP_X),
    y: GARDEN.y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function plotRect(bedIndex, plotIndex) {
  const bed = bedRect(bedIndex);
  const col = plotIndex % 2;
  const row = Math.floor(plotIndex / 2);
  const innerW = bed.w - BED_FRAME * 2;
  const innerH = bed.h - BED_FRAME * 2;
  const pw = (innerW - PLOT_GAP) / 2;
  const ph = (innerH - PLOT_GAP) / 2;
  return {
    x: bed.x + BED_FRAME + col * (pw + PLOT_GAP),
    y: bed.y + BED_FRAME + row * (ph + PLOT_GAP),
    w: pw,
    h: ph,
  };
}

export function plotIndexAt(px, py) {
  for (let bed = 0; bed < BED_COLS * BED_ROWS; bed++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      const r = plotRect(bed, p);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) {
        return { bed, plot: p, index: bed * PLOTS_PER_BED + p, rect: r };
      }
    }
  }
  return null;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

// Top-bar buttons (right side, laid out right to left).
export const END_DAY_BTN = { x: 1052, y: 8, w: 128, h: 40 };
export const PAUSE_BTN = { x: 1188, y: 8, w: 40, h: 40 };
export const MUTE_BTN = { x: 1232, y: 8, w: 40, h: 40 };

// Seed shop cards inside the left panel: one per crop, 6 cards.
export function seedCardRect(i) {
  return { x: LEFT_PANEL.x + 8, y: 140 + i * 64, w: LEFT_PANEL.w - 16, h: 58 };
}

// Sell button at the bottom of the harvest basket box.
export const SELL_BTN = { x: LEFT_PANEL.x + 8, y: 736, w: LEFT_PANEL.w - 16, h: 40 };

// Tool belt buttons in the bottom bar.
export const TOOLS = ['hoe', 'seeds', 'can', 'basket'];
export function toolButtonRect(i) {
  return { x: BOTTOM_BAR.x + 8 + i * 172, y: BOTTOM_BAR.y + 6, w: 162, h: 56 };
}

// Big centred buttons used by the overlays.
export function centreButton(y, w = 260, h = 52) {
  return { x: (W - w) / 2, y, w, h };
}
