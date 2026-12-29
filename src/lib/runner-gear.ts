/**
 * Single source of truth for Dafanda's gear, shared by:
 *  - the playable Ahdaverse Runner canvas (minigame.tsx)
 *  - the scroll-driven rescue scene (document-rescue.tsx)
 *  - the clickable backpack opening transition (bag-opening.tsx)
 *
 * Everything is authored in the 266x480 coordinate space of one cell of
 * /images/runner-spritesheet.png, so the same SVG markup lands on the exact
 * same spot on his back in every scene with identical shape, colour & detail.
 */

const COLORS = {
  body: "#0E7C86",
  bodyDark: "#0B646D",
  bodyLight: "#17939E",
  outline: "#1A1B19",
  accent: "#E9C446",
  cream: "#FFF7CC",
  zipper: "#C7D8DA",
};

/** Backpack + shoulder strap, aligned to Dafanda's back in a 266x480 cell. */
export function backpackSvgContent(options?: { open?: boolean }): string {
  const open = Boolean(options?.open);
  return `
    <!-- shoulder strap across his shirt (drawn over the character) -->
    <path d="M 132 112 C 144 116 154 130 152 150 L 146 194 L 135 194 L 140 150 C 141 135 136 124 128 120 Z"
      fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linejoin="round" />
    <rect x="140" y="160" width="11" height="7" rx="1.8" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.4" />

    <!-- top carry handle -->
    <path d="M 108 116 C 108 102 124 102 124 116" fill="none" stroke="${COLORS.outline}" stroke-width="4" stroke-linecap="round" />
    <path d="M 110 115 C 110 105 122 105 122 115" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.6" stroke-linecap="round" />

    <!-- main bag body -->
    <rect x="94" y="114" width="45" height="94" rx="12" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 100 120 L 100 200" stroke="${COLORS.bodyLight}" stroke-width="2" stroke-linecap="round" opacity="0.65" />

    ${
      open
        ? `
      <!-- dark open mouth + warm glow from inside -->
      <ellipse cx="116.5" cy="122" rx="20" ry="8" fill="${COLORS.outline}" />
      <ellipse cx="116.5" cy="122" rx="15" ry="5" fill="${COLORS.accent}" opacity="0.55" />
      <!-- flap swung up and back -->
      <path d="M 94 116 C 96 94 136 90 139 116 C 126 126 106 126 94 116 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M 99 112 C 108 102 126 101 134 112" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.6" stroke-linecap="round" opacity="0.8" />
    `
        : `
      <!-- closed top flap -->
      <path d="M 94 120 C 94 110 139 110 139 120 L 139 141 C 126 148 107 148 94 141 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.4" stroke-linejoin="round" />
      <path d="M 99 122 C 110 117 124 117 134 122" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.6" stroke-linecap="round" opacity="0.8" />
      <rect x="112" y="138" width="9" height="7" rx="2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.4" />
    `
    }

    <!-- front pocket + zipper -->
    <rect x="100" y="160" width="33" height="34" rx="7" fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2" />
    <path d="M 104 169 L 129 169" stroke="${COLORS.outline}" stroke-width="1.6" stroke-linecap="round" />
    <path d="M 104 169 L 129 169" stroke="${COLORS.zipper}" stroke-width="0.9" stroke-dasharray="2 2" />
    <rect x="123" y="166" width="4" height="6" rx="1.2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="0.9" />

    <!-- side mesh pocket -->
    <path d="M 88 160 C 84 160 84 188 88 188 L 95 188 L 95 160 Z" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="1.8" />
    <path d="M 87 166 L 94 166 M 87 174 L 94 174 M 87 182 L 94 182" stroke="${COLORS.zipper}" stroke-width="1" opacity="0.6" />

    <!-- achievement badge on the bag -->
    <path d="M 116.5 148 L 119 153 L 124.5 153.8 L 120.5 157.5 L 121.5 163 L 116.5 160.4 L 111.5 163 L 112.5 157.5 L 108.5 153.8 L 114 153 Z"
      fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.1" stroke-linejoin="round" />
    <!-- small brand mark -->
    <text x="116.5" y="189" text-anchor="middle" fill="${COLORS.cream}"
      font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="5.6" font-weight="700" letter-spacing="0.35">ahdaverse</text>
  `;
}

/**
 * Front view of the very same backpack for the tappable close-up.
 * Same palette, flap, buckle, star badge, pocket & zipper so it is unmistakably
 * the bag Dafanda was wearing; only the perspective changes to show its shape.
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

/** Small sci-fi blaster held in Dafanda's forward hand while firing. */
export function blasterSvgContent(options?: { flashing?: boolean }): string {
  const flash = Boolean(options?.flashing);
  return `
    <g transform="translate(208 150) rotate(-26)">
      <!-- grip in his fist -->
      <rect x="-6" y="-4" width="11" height="12" rx="2.5" fill="${COLORS.outline}" />
      <!-- barrel -->
      <rect x="3" y="-6" width="42" height="11" rx="3.5" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="2.2" />
      <rect x="10" y="-3" width="24" height="4" rx="2" fill="${COLORS.accent}" />
      <rect x="38" y="-8" width="9" height="15" rx="2.5" fill="${COLORS.outline}" />
      <rect x="41" y="-5" width="3" height="9" rx="1.5" fill="${COLORS.cream}" />
      <path d="M 18 5 L 22 11 L 30 11 L 32 5" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="1.6" stroke-linejoin="round" />
      ${
        flash
          ? `<path d="M 48 -1 L 62 -7 L 57 0 L 65 6 L 50 3 Z" fill="${COLORS.cream}" stroke="${COLORS.accent}" stroke-width="1.4" />
             <circle cx="51" cy="0" r="4.5" fill="${COLORS.accent}" opacity="0.85" />`
          : ""
      }
    </g>
  `;
}

/** Muzzle flash only, aligned to the blaster above. */
export function blasterFlashSvgContent(): string {
  return `<g transform="translate(208 150) rotate(-26)">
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
          ? blasterSvgContent()
          : blasterSvgContent({ flashing: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="266" height="480" viewBox="0 0 266 480">${inner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
