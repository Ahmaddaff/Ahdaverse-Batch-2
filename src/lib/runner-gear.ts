/**
 * Single source of truth for Dafanda's gear, shared by:
 *  - the playable Ahdaverse Runner canvas (minigame.tsx)
 *  - the scroll-driven rescue scene (document-rescue.tsx)
 *  - the tap-to-open backpack finale (bag-opening.tsx)
 *
 * Everything is authored in the 266x480 coordinate space of one cell of
 * /images/runner-spritesheet.png, so the same SVG lands on the exact same
 * spot on his back in every scene with identical shape, colour & detail.
 */

const COLORS = {
  body: "#0E7C86",
  bodyDark: "#0B646D",
  bodyLight: "#17939E",
  outline: "#1A1B19",
  accent: "#E9C446",
  cream: "#FFF7CC",
  zipper: "#C7D8DA",
  skin: "#C98B62",
};

/** Shoulder pivot where the backpack hangs (used for natural sway). */
export const PACK_PIVOT = { x: 130, y: 120 };

/** Backpack worn on Dafanda's back (side/three-quarter view facing right).
 *  Outer face toward the viewer, depth gusset toward his body, and a clearly
 *  visible shoulder strap crossing over his shoulder onto his chest. */
export function backpackSvgContent(options?: { open?: boolean }): string {
  const open = Boolean(options?.open);
  return `
    <!-- top carry handle -->
    <path d="M 100 120 C 100 105 118 105 118 120" fill="none" stroke="${COLORS.outline}" stroke-width="4" stroke-linecap="round" />
    <path d="M 102 118 C 102 109 116 109 116 118" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.6" stroke-linecap="round" />

    <!-- depth gusset toward his body -->
    <path d="M 124 122 C 134 122 138 128 138 138 L 138 194 C 138 202 133 206 126 206 L 124 206 Z"
      fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.4" stroke-linejoin="round" />
    <!-- side mesh pocket on the gusset -->
    <rect x="127" y="162" width="9" height="28" rx="3" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="1.5" />
    <path d="M 128 169 L 135 169 M 128 176 L 135 176 M 128 183 L 135 183"
      stroke="${COLORS.zipper}" stroke-width="0.9" opacity="0.6" />

    <!-- main outer face -->
    <rect x="90" y="118" width="38" height="88" rx="11" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 96 126 L 96 198" stroke="${COLORS.bodyLight}" stroke-width="1.8" stroke-linecap="round" opacity="0.55" />

    ${
      open
        ? `
      <!-- open mouth + glow from inside -->
      <ellipse cx="109" cy="124" rx="17" ry="6" fill="${COLORS.outline}" />
      <ellipse cx="109" cy="124" rx="12" ry="4" fill="${COLORS.accent}" opacity="0.6" />
      <path d="M 90 120 C 92 98 131 94 133 119 C 121 128 101 128 90 120 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.3" stroke-linejoin="round" />
    `
        : `
      <!-- closed top flap -->
      <path d="M 90 122 C 90 112 129 112 129 122 L 129 143 C 118 149 101 149 90 143 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.3" stroke-linejoin="round" />
      <path d="M 95 124 C 104 119 115 119 124 124" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
      <rect x="105" y="140" width="9" height="7" rx="2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.3" />
    `
    }

    <!-- achievement star -->
    <path d="M 109 151 L 111.4 156 L 116.6 156.8 L 112.8 160.4 L 113.7 165.6 L 109 163 L 104.3 165.6 L 105.2 160.4 L 101.4 156.8 L 106.6 156 Z"
      fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.1" stroke-linejoin="round" />

    <!-- front pocket + zipper + brand -->
    <rect x="94" y="168" width="30" height="30" rx="6" fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2" />
    <path d="M 98 176 L 120 176" stroke="${COLORS.outline}" stroke-width="1.5" stroke-linecap="round" />
    <path d="M 98 176 L 120 176" stroke="${COLORS.zipper}" stroke-width="0.9" stroke-dasharray="2 2" />
    <rect x="115" y="173" width="4" height="6" rx="1.2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="0.9" />
    <text x="109" y="192" text-anchor="middle" fill="${COLORS.cream}"
      font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="5.2" font-weight="700" letter-spacing="0.3">ahdaverse</text>

    <!-- shoulder strap crossing over his shoulder onto his chest, clearly visible -->
    <path d="M 129 119 C 142 120 154 129 155 143 L 148 190 L 137 190 L 143 143 C 142 134 136 128 127 127 Z"
      fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linejoin="round" />
    <path d="M 133 124 C 143 127 149 134 150 143" fill="none" stroke="${COLORS.cream}" stroke-width="1" opacity="0.45" />
    <rect x="140" y="158" width="11" height="7" rx="1.8" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.4" />
    <!-- waist strap holding the bag close to his body -->
    <path d="M 133 196 L 150 194 L 150 200 L 133 202 Z" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="1.6" />
  `;
}

/**
 * Front view of the very same backpack for the tappable close-up.
 * Same palette, flap, buckle, star badge, pocket & zipper; only perspective changes.
 */
export function backpackFrontSvgContent(options?: { open?: boolean }): string {
  const open = Boolean(options?.open);
  return `
    <!-- top carry handle -->
    <path d="M 62 28 C 62 8 98 8 98 28" fill="none" stroke="${COLORS.outline}" stroke-width="6" stroke-linecap="round" />
    <path d="M 65 27 C 65 13 95 13 95 27" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2.4" stroke-linecap="round" />

    <!-- side mesh pockets -->
    <rect x="13" y="112" width="20" height="58" rx="8" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 17 124 L 29 124 M 17 136 L 29 136 M 17 148 L 29 148 M 17 160 L 29 160"
      stroke="${COLORS.zipper}" stroke-width="1.5" opacity="0.55" />
    <rect x="127" y="112" width="20" height="58" rx="8" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 131 124 L 143 124 M 131 136 L 143 136 M 131 148 L 143 148 M 131 160 L 143 160"
      stroke="${COLORS.zipper}" stroke-width="1.5" opacity="0.55" />

    <!-- main body -->
    <rect x="24" y="26" width="112" height="170" rx="22" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="3.4" />
    <path d="M 34 40 L 34 182" stroke="${COLORS.bodyLight}" stroke-width="2.5" stroke-linecap="round" opacity="0.55" />
    <path d="M 126 40 L 126 182" stroke="${COLORS.bodyDark}" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />

    ${
      open
        ? `
      <!-- open mouth with warm glow inside -->
      <ellipse cx="80" cy="40" rx="46" ry="14" fill="${COLORS.outline}" />
      <ellipse cx="80" cy="40" rx="38" ry="9" fill="${COLORS.accent}" opacity="0.6" />
      <!-- flap swung up behind the bag -->
      <path d="M 26 30 C 28 2 132 2 134 30 C 112 46 48 46 26 30 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="3" stroke-linejoin="round" />
      <path d="M 36 26 C 56 14 104 14 124 26" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2" stroke-linecap="round" opacity="0.8" />
    `
        : `
      <!-- closed top flap -->
      <path d="M 24 34 C 24 20 136 20 136 34 L 136 78 C 112 94 48 94 24 78 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="3" stroke-linejoin="round" />
      <path d="M 34 36 C 56 28 104 28 126 36" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2" stroke-linecap="round" opacity="0.8" />
      <rect x="71" y="76" width="18" height="11" rx="3" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="2" />
    `
    }

    <!-- achievement star badge -->
    <path d="M 80 94 L 84.6 103 L 94.8 104.4 L 87.3 111.6 L 89.2 121.7 L 80 116.8 L 70.8 121.7 L 72.7 111.6 L 65.2 104.4 L 75.4 103 Z"
      fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.8" stroke-linejoin="round" />

    <!-- front pocket + zipper + small ahdaverse brand -->
    <rect x="42" y="128" width="76" height="56" rx="12" fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2.8" />
    <path d="M 50 142 L 110 142" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linecap="round" />
    <path d="M 50 142 L 110 142" stroke="${COLORS.zipper}" stroke-width="1.2" stroke-dasharray="3 3" />
    <rect x="101" y="137" width="7" height="10" rx="2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.4" />
    <text x="80" y="168" text-anchor="middle" fill="${COLORS.cream}"
      font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700" letter-spacing="1.2">ahdaverse</text>
  `;
}

/** Measured fist centre for each frame of the 266x480 Runner spritesheet. */
export const FIST_BY_FRAME: Record<number, { x: number; y: number }> = {
  0: { x: 215, y: 158 },
  1: { x: 222, y: 172 },
  2: { x: 224, y: 174 },
  3: { x: 180, y: 133 }, // jump / dodge frame
  4: { x: 222, y: 187 },
  5: { x: 180, y: 133 },
  6: { x: 231, y: 177 },
};

/** Blaster grip anchored inside the fist, with fingers wrapping over it. */
export function blasterSvgContent(frame: number): string {
  const hand = FIST_BY_FRAME[frame] ?? FIST_BY_FRAME[0];
  return `
    <g transform="translate(${hand.x} ${hand.y}) rotate(-28)">
      <!-- grip seated inside the fist -->
      <rect x="-7" y="-4" width="13" height="11" rx="2.5" fill="${COLORS.outline}" />
      <!-- barrel -->
      <rect x="3" y="-6" width="42" height="11" rx="3.5" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="2.2" />
      <rect x="10" y="-3" width="24" height="4" rx="2" fill="${COLORS.accent}" />
      <rect x="38" y="-8" width="9" height="15" rx="2.5" fill="${COLORS.outline}" />
      <rect x="41" y="-5" width="3" height="9" rx="1.5" fill="${COLORS.cream}" />
      <path d="M 18 5 L 22 11 L 30 11 L 32 5" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="1.6" stroke-linejoin="round" />
      <!-- fingers curled over the grip so it is unmistakably held -->
      <path d="M -5 -5 C -1 -8 4 -8 7 -5 L 7 -1 C 3 1 -2 1 -5 -1 Z" fill="${COLORS.skin}" stroke="${COLORS.outline}" stroke-width="1.2" />
      <path d="M -4 0 C 0 -2 5 -2 8 0 L 8 4 C 4 6 -1 6 -4 4 Z" fill="${COLORS.skin}" stroke="${COLORS.outline}" stroke-width="1.2" />
      <path d="M -3 5 C 1 3 5 3 8 5 L 7 8 C 4 10 0 10 -3 8 Z" fill="${COLORS.skin}" stroke="${COLORS.outline}" stroke-width="1.1" />
      <path d="M 6 -7 C 10 -8 13 -6 12 -3 C 10 -1 7 -2 5 -4 Z" fill="${COLORS.skin}" stroke="${COLORS.outline}" stroke-width="1.1" />
    </g>
  `;
}

/** Muzzle flash only, aligned to the blaster above. */
export function blasterFlashSvgContent(frame: number): string {
  const hand = FIST_BY_FRAME[frame] ?? FIST_BY_FRAME[0];
  return `<g transform="translate(${hand.x} ${hand.y}) rotate(-28)">
    <path d="M 48 -1 L 62 -7 L 57 0 L 65 6 L 50 3 Z" fill="${COLORS.cream}" stroke="${COLORS.accent}" stroke-width="1.4" />
    <circle cx="51" cy="0" r="4.5" fill="${COLORS.accent}" opacity="0.85" />
  </g>`;
}

/** Full-cell SVG data URL for canvas rendering (identical art to the DOM SVG). */
export function gearDataUrl(kind: "backpack" | "backpack-open" | "blaster" | "blaster-flash"): string {
  const inner =
    kind === "backpack"
      ? backpackSvgContent()
      : kind === "backpack-open"
        ? backpackSvgContent({ open: true })
        : kind === "blaster"
          ? blasterSvgContent(0)
          : blasterFlashSvgContent(0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="266" height="480" viewBox="0 0 266 480">${inner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
