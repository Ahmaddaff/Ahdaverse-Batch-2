"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { certificates, skDocuments } from "@/data/site-data";
import { useUnlock } from "@/components/providers/unlock-provider";
import {
  GRIP_FRAME,
  PACK_PIVOT,
  backpackSvgContent,
  blasterFlashSvgContent,
  blasterSvgContent,
} from "@/lib/runner-gear";
import { BagOpening } from "./bag-opening";

/* ------------------------------------------------------------------ *
 *  Post-game cinematic chase (long scroll):
 *  1. Dafanda runs with his backpack and fires a blaster at the UFO.
 *  2. The UFO breaks open and all 11 certificates + 3 SK shrink into
 *     Dafanda's body and vanish as they are collected into the backpack.
 *  3. A light beam leads to a close-up of the backpack — tap to open it,
 *     smoke escapes and the documents fly down into the archive.
 * ------------------------------------------------------------------ */

/* exact frames used by Ahdaverse Runner (runner-spritesheet-body.png):
   the whole body/head runs like the game; only the pistol arm (overlaid
   from the grip frame) stays perfectly still */
const RUN_FRAMES = [0, 1, 2, 4, 6];

/* torso offset per frame relative to the grip frame (frame 2), measured
   from the chest flag patch — lets the frozen chest/pistol arm ride the
   body bounce so the composite stays seamless while the body runs */
const TORSO_OFFSET: Record<number, { x: number; y: number }> = {
  0: { x: 11, y: -19 },
  1: { x: 0, y: -6 },
  2: { x: 0, y: 0 },
  4: { x: -2, y: 12 },
  6: { x: 4, y: -3 },
};

/* game-like run cadence (ms per stride frame) — time-driven so the legs
   keep a steady rhythm no matter how fast the user scrolls */
const RUN_FRAME_MS = 85;

/* all 11 certificates + 3 SK front pages, in order */
const ALL_DOCS = [
  ...certificates.map((c) => ({ src: c.image, label: "SERTIFIKAT" })),
  ...skDocuments.map((s) => ({ src: s.pages[0], label: "SK" })),
];

const SHOT_COUNT = 8;
const SHOT_START = 0.025;
const SHOT_STEP = 0.038;
const SHOT_DUR = 0.06;
/* the UFO takes the last hits, loses control and crashes before it drops anything */
const DEFEAT_AT = 0.36;
const UFO_SHOT_TIMES = Array.from({ length: 4 }, (_, i) => 0.06 + i * 0.062);
const DOC_START = 0.47;
const DOC_STEP = 0.018;
const DOC_DUR = 0.135;

const STARS = Array.from({ length: 44 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 19) % 86}%`,
  size: i % 7 === 0 ? 2.4 : 1.4,
  delay: (i % 9) * 0.22,
  warm: i % 6 === 0,
}));

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/** Sidearm held level at a fixed point — never swings with the stride,
 *  and stays gripped for the entire chase (not just while firing). */
function RunnerBlaster({
  p,
  offset,
}: {
  p: MotionValue<number>;
  offset: { x: number; y: number };
}) {
  const opacity = useTransform(p, (v) => clamp01(1 - (v - 0.82) / 0.08));
  const recoil = useTransform(p, (v) => {
    let kick = 0;
    for (let i = 0; i < SHOT_COUNT; i++) {
      const s = SHOT_START + i * SHOT_STEP;
      kick += Math.exp(-Math.pow((v - s) / 0.009, 2)) * 2.5;
    }
    return kick;
  });
  const flash = useTransform(p, (v) => {
    let peak = 0;
    for (let i = 0; i < SHOT_COUNT; i++) {
      const s = SHOT_START + i * SHOT_STEP;
      peak = Math.max(peak, Math.exp(-Math.pow((v - s) / 0.007, 2)));
    }
    return peak;
  });

  return (
    <motion.g style={{ opacity, x: recoil }}>
      <g transform={`translate(${offset.x} ${offset.y})`}>
        <g dangerouslySetInnerHTML={{ __html: blasterSvgContent() }} />
        <motion.g
          style={{ opacity: flash }}
          dangerouslySetInnerHTML={{ __html: blasterFlashSvgContent() }}
        />
      </g>
    </motion.g>
  );
}

/** One energy bolt fired by Dafanda toward the UFO, scrubbed by scroll. */
function RunnerShot({ p, index }: { p: MotionValue<number>; index: number }) {
  const start = SHOT_START + index * SHOT_STEP;
  const t = useTransform(p, (v) => clamp01((v - start) / SHOT_DUR));
  const left = useTransform(t, (v) => `${25 + 41 * v}%`);
  const top = useTransform(t, (v) => `${44 - 22 * v}%`);
  const opacity = useTransform(p, (v) => {
    if (v < start || v > start + SHOT_DUR) return 0;
    return Math.min(1, Math.sin(Math.PI * clamp01((v - start) / SHOT_DUR)) * 1.5);
  });
  const scale = useTransform(t, (v) => 0.75 + 0.55 * Math.sin(Math.PI * v));

  return (
    <motion.div
      style={{ left, top, opacity, scale, rotate: -14 }}
      className="pointer-events-none absolute z-20 -ml-5 -mt-1 h-2 w-10 rounded-full bg-[linear-gradient(90deg,transparent,#0E7C86,#E9C446,#FFF7CC)] shadow-[0_0_14px_rgba(233,196,70,0.95)]"
    />
  );
}

/** One of the UFO's return bolts — skims past overhead during the firefight. */
function UfoShot({ p, index }: { p: MotionValue<number>; index: number }) {
  const start = UFO_SHOT_TIMES[index];
  const dur = 0.055;
  const t = useTransform(p, (v) => clamp01((v - start) / dur));
  const left = useTransform(t, (v) => `${68 - 46 * v}%`);
  const top = useTransform(t, (v) => `${24 + 16 * v}%`);
  const opacity = useTransform(p, (v) => {
    if (v < start || v > start + dur) return 0;
    return Math.min(1, Math.sin(Math.PI * clamp01((v - start) / dur)) * 1.5);
  });
  const scale = useTransform(t, (v) => 0.7 + 0.5 * Math.sin(Math.PI * v));

  return (
    <motion.div
      style={{ left, top, opacity, scale, rotate: 145 }}
      className="pointer-events-none absolute z-20 -ml-1 -mt-5 h-10 w-2 rounded-full bg-[linear-gradient(180deg,#E9C446,#FFF7CC,#E9C446)] shadow-[0_0_16px_rgba(233,196,70,0.95)]"
    />
  );
}

/** Gold sparks bursting out of the UFO the moment it is defeated. */
function DefeatSpark({ p, index }: { p: MotionValue<number>; index: number }) {
  const t = useTransform(p, (v) => clamp01((v - DEFEAT_AT) / 0.09));
  const angle = (index / 8) * Math.PI * 2 + 0.4;
  const dist = 24 + (index % 3) * 15;
  const left = useTransform(t, (v) => `${69 + Math.cos(angle) * dist * v}%`);
  const top = useTransform(t, (v) => `${17 + Math.sin(angle) * dist * 0.7 * v}%`);
  const opacity = useTransform(t, (v) => (v <= 0 || v >= 1 ? 0 : Math.sin(Math.PI * v)));
  const scale = useTransform(t, (v) => 0.4 + 0.9 * v);

  return (
    <motion.span
      aria-hidden="true"
      style={{ left, top, opacity, scale }}
      className="pointer-events-none absolute z-20 -ml-2 -mt-2 h-4 w-4 rounded-full bg-[radial-gradient(closest-side,#FFF7CC,#E9C446_60%,transparent)]"
    />
  );
}

/** One of the 14 real documents shrinking into Dafanda and vanishing on touch. */
function FallingDoc({
  p,
  index,
  src,
}: {
  p: MotionValue<number>;
  index: number;
  src: string;
}) {
  const start = DOC_START + index * DOC_STEP;
  const t = useTransform(p, (v) => smooth((v - start) / DOC_DUR));
  const fromX = 63 + (index % 4) * 2.4;
  /* Dafanda's chest / backpack area, not his feet — never piles in front */
  const toX = 14 + (index % 4) * 1.3;
  const fromY = 16 + (index % 4) * 3.4;
  const toY = 45 + (index % 3) * 1.6;

  const left = useTransform(t, (v) => `${fromX + (toX - fromX) * v}%`);
  const top = useTransform(t, (v) => `${fromY + (toY - fromY) * v - Math.sin(Math.PI * v) * 9}%`);
  const rotate = useTransform(t, (v) => -18 + 34 * v + Math.sin(v * Math.PI * 2 + index) * 8);
  /* shrinks all the way down as it reaches his body */
  const scale = useTransform(t, (v) => 0.78 * (1 - 0.92 * v));
  const opacity = useTransform(p, (v) => {
    if (v < start - 0.015) return 0;
    if (v < start + 0.025) return clamp01((v - (start - 0.015)) / 0.04);
    const fadeStart = start + DOC_DUR * 0.76;
    if (v > fadeStart) return clamp01(1 - (v - fadeStart) / (DOC_DUR * 0.24));
    return 1;
  });
  const glow = useTransform(t, (v) => 0.25 + 0.55 * Math.sin(Math.PI * v));

  return (
    <motion.div
      style={{ left, top, rotate, scale, opacity }}
      className="pointer-events-none absolute z-20 -ml-8 -mt-6 w-16 overflow-hidden rounded-md border-2 border-[#FAFAF8] bg-[#FAFAF8] shadow-[0_10px_24px_rgba(26,27,25,0.22)] sm:w-20"
    >
      <motion.div
        style={{ opacity: glow }}
        className="pointer-events-none absolute -inset-[3px] -z-10 rounded-lg ring-1 ring-[#E9C446]/45"
      />
      <div className="relative aspect-[1755/1240] w-full overflow-hidden bg-[#E9E7DF]">
        <Image
          src={src}
          alt="Dokumen pencapaian yang disimpan Dafanda"
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>
    </motion.div>
  );
}

export function DocumentRescue() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { unlock } = useUnlock();
  const [percent, setPercent] = useState(0);
  const [runnerFrame, setRunnerFrame] = useState(RUN_FRAMES[0]);
  const [bagReady, setBagReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  // long, buttery scrub — every bit of scroll moves the story forward
  const p = useSpring(scrollYProgress, {
    stiffness: 58,
    damping: 24,
    mass: 0.65,
    restDelta: 0.0004,
  });

  useMotionValueEvent(p, "change", (v) => {
    const clamped = clamp01(v);
    const next = Math.round(clamped * 100);
    setPercent((prev) => (prev === next ? prev : next));
    // the Dokumen Pencapaian page only appears once the backpack is opened
    if (clamped >= 0.9) setBagReady(true);
  });

  /* steady game-like run cadence — time-driven so the stride stays smooth
     and even regardless of scroll speed; only animates while on screen */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let visible = false;
    let timer: number | undefined;
    let step = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          timer = window.setInterval(() => {
            step += 1;
            const frame = RUN_FRAMES[step % RUN_FRAMES.length];
            setRunnerFrame((prev) => (prev === frame ? prev : frame));
          }, RUN_FRAME_MS);
        } else {
          window.clearInterval(timer);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(track);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  /* the frozen chest/pistol arm rides the body bounce of the current frame */
  const torsoOffset = TORSO_OFFSET[runnerFrame] ?? { x: 0, y: 0 };

  /* --- UFO: hit flashes while Dafa shoots, then loses control and crashes --- */
  const ufoLeft = useTransform(
    p,
    (v) => `${64 + 4 * clamp01(v / 0.3) + 7 * clamp01((v - DEFEAT_AT) / 0.16)}%`
  );
  const ufoTop = useTransform(
    p,
    (v) => `${18 - 2 * clamp01(v / 0.3) + 58 * smooth(clamp01((v - DEFEAT_AT) / 0.16))}%`
  );
  const ufoRotate = useTransform(p, [0, 0.3, DEFEAT_AT, 0.42, 0.5], [-5, 7, -18, 45, 95]);
  const ufoOpacity = useTransform(p, [0.42, 0.53], [1, 0]);
  const ufoShake = useTransform(p, (v) =>
    v >= DEFEAT_AT && v <= 0.46 ? Math.sin(v * 380) * 7 : 0
  );
  const ufoHit = useTransform(p, (v) =>
    v >= 0.07 && v <= DEFEAT_AT ? (Math.sin(v * 250) > 0.3 ? 0.7 : 0.08) : 0
  );
  const ufoScale = useTransform(p, (v) => {
    let s = 1;
    if (v >= 0.07 && v <= DEFEAT_AT) s += 0.04 * Math.abs(Math.sin(v * 250));
    if (v >= DEFEAT_AT && v <= 0.46) s += 0.05 * Math.abs(Math.sin(v * 320));
    return s;
  });
  const beamOpacity = useTransform(p, [0, 0.3, DEFEAT_AT, 0.42], [0.95, 0.7, 0.35, 0]);

  /* --- Dafanda runs forward steadily --- */
  const heroLeft = useTransform(
    p,
    (v) => `${2 + 10 * clamp01(v / 0.6) + 4 * clamp01((v - 0.6) / 0.4)}%`
  );
  const heroBottom = useTransform(
    p,
    (v) => `${-3 + 2 * clamp01(v / 0.6) + 1 * clamp01((v - 0.6) / 0.4)}%`
  );
  const heroRotate = useTransform(p, [0, 0.3, 0.8, 1], [-6, -3, 2, 4]);
  const heroScale = useTransform(p, [0, 0.6, 1], [0.9, 1.0, 1.04]);
  const effortOpacity = useTransform(p, [0, 0.3, 0.8], [0.25, 0.85, 1]);

  /* Backpack hangs from his shoulders and sways with each stride — kept in
     phase with the time-driven run cycle so it never drifts from the legs. */
  const strideIndex = Math.max(0, RUN_FRAMES.indexOf(runnerFrame));
  const phase = (strideIndex * Math.PI * 2) / RUN_FRAMES.length;
  const packRotate = Math.sin(phase) * 1.8;
  const packBob = Math.abs(Math.cos(phase)) * -1.2;

  /* --- overlays --- */
  const glitchOpacity = useTransform(p, [0, 0.08, 0.3], [0.75, 0.35, 0.06]);
  const cutsceneOpacity = useTransform(p, [0.82, 0.9], [0, 1]);
  const cutsceneScale = useTransform(p, [0.82, 0.96], [0.05, 1]);
  const whiteout = useTransform(p, [0.88, 0.99], [0, 0.45]);
  const wordmarkX = useTransform(p, [0, 1], [100, -220]);
  const aimDraw = useTransform(p, [0.02, 0.2], [0, 1]);
  const aimOpacity = useTransform(p, [0, 0.02, 0.26, 0.31], [0, 0.6, 0.6, 0]);

  const goToCertificates = () => {
    // only after every document has flown out of the bag does the page appear
    unlock(1);
    window.requestAnimationFrame(() => {
      document.getElementById("certificates")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <div ref={trackRef} data-rescue-track="true" className="relative h-[1300vh]">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] min-h-[560px] flex-col justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-5xl"
        >
          <div className="relative h-[min(64vh,520px)] min-h-[390px] overflow-hidden rounded-2xl border border-arcade-line bg-arcade-bg shadow-[0_0_60px_rgba(26,27,25,0.12)]">
            {/* warm universe gradient */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_18%,rgba(233,196,70,0.14),transparent_55%),radial-gradient(ellipse_at_20%_85%,rgba(14,124,134,0.12),transparent_55%),linear-gradient(180deg,#FAFAF8_0%,#F2F1ED_100%)]" />

            {/* subtle starfield */}
            {STARS.map((s, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`absolute rounded-full ${s.warm ? "bg-[#E9C446]" : "bg-[#5F625C]"}`}
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  opacity: 0.35,
                  animation: `twinkle 3.4s ease-in-out ${s.delay}s infinite`,
                }}
              />
            ))}

            {/* faint drifting wordmark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <motion.span
                style={{ x: wordmarkX }}
                className="whitespace-nowrap font-display text-[13vw] font-black tracking-tight text-[#1A1B19]/[0.045]"
              >
                AHDAVERSE
              </motion.span>
            </div>

            {/* broken-game scanlines */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: glitchOpacity }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
            >
              {[14, 31, 48, 67, 83].map((y, i) => (
                <span
                  key={y}
                  className="absolute inset-x-0 h-[2px]"
                  style={{
                    top: `${y}%`,
                    left: `${(i % 2) * 12}px`,
                    background:
                      i % 2 === 0
                        ? "linear-gradient(90deg,transparent,rgba(14,124,134,0.35),transparent)"
                        : "linear-gradient(90deg,transparent,rgba(233,196,70,0.35),transparent)",
                  }}
                />
              ))}
              <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(26,27,25,0.025)_0px,rgba(26,27,25,0.025)_1px,transparent_1px,transparent_4px)]" />
            </motion.div>

            {/* alien UFO + tractor beam — shot down before it can drop anything */}
            <motion.div
              style={{
                left: ufoLeft,
                top: ufoTop,
                rotate: ufoRotate,
                opacity: ufoOpacity,
                scale: ufoScale,
                x: ufoShake,
              }}
              className="pointer-events-none absolute z-20 -ml-[110px] -mt-[40px] w-[220px]"
            >
              <motion.div
                style={{
                  opacity: beamOpacity,
                  clipPath: "polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)",
                }}
                className="mx-auto h-[210px] w-[150px] bg-[linear-gradient(180deg,rgba(233,196,70,0.42)_0%,rgba(14,124,134,0.16)_55%,transparent_100%)]"
              />
              <div className="relative -mt-[210px] flex justify-center">
                <div className="animate-[ufo_float_4.5s_ease-in-out_infinite] relative w-[190px] drop-shadow-[0_14px_24px_rgba(26,27,25,0.18)]">
                  <motion.div
                    style={{ opacity: ufoHit }}
                    className="absolute -inset-4 -z-10 rounded-full bg-[#E9C446] blur-xl"
                  />
                  <svg viewBox="0 0 220 130" fill="none" className="w-full">
                    {/* glass dome */}
                    <path
                      d="M64 66 C64 28 82 12 110 12 C138 12 156 28 156 66 Z"
                      fill="#FAFAF8"
                      fillOpacity="0.55"
                      stroke="#0E7C86"
                      strokeWidth="2"
                    />
                    {/* two worried yellow aliens inside the dome */}
                    <g>
                      <ellipse cx="92" cy="44" rx="14" ry="15" fill="#E9C446" />
                      <ellipse cx="126" cy="44" rx="14" ry="15" fill="#F2D34B" />
                      <ellipse cx="92" cy="45" rx="9" ry="7" fill="#FAFAF8" />
                      <ellipse cx="126" cy="45" rx="9" ry="7" fill="#FAFAF8" />
                      <circle cx="90" cy="45" r="3.4" fill="#1A1B19" />
                      <circle cx="128" cy="45" r="3.4" fill="#1A1B19" />
                      <path d="M87 54 Q92 50 97 54" stroke="#1A1B19" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M121 54 Q126 50 131 54" stroke="#1A1B19" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M88 28 L84 18" stroke="#E9C446" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="M130 28 L134 18" stroke="#F2D34B" strokeWidth="1.6" strokeLinecap="round" />
                      <circle cx="84" cy="17" r="2.2" fill="#E9C446" />
                      <circle cx="134" cy="17" r="2.2" fill="#F2D34B" />
                    </g>
                    <path d="M76 52 C78 34 88 24 99 21" stroke="#72B4BA" strokeWidth="2.5" strokeLinecap="round" />
                    <ellipse cx="110" cy="70" rx="96" ry="19" fill="#1A1B19" />
                    <ellipse cx="110" cy="66" rx="96" ry="17" fill="#0E7C86" />
                    <ellipse cx="110" cy="63" rx="96" ry="13" fill="#FAFAF8" fillOpacity="0.92" stroke="#0E7C86" strokeWidth="2" />
                    <ellipse cx="110" cy="72" rx="76" ry="9" fill="#1A1B19" fillOpacity="0.85" />
                    {[48, 72, 96, 124, 148, 172].map((cx, i) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={70 + Math.abs(i - 2.5) * 1.2}
                        r="3.2"
                        fill="#E9C446"
                        className="animate-pulse"
                      />
                    ))}
                  </svg>
                </div>
              </div>
            </motion.div>

            {/* aim guide from Dafanda's blaster to the UFO — only during the firefight */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              style={{ opacity: aimOpacity }}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <linearGradient id="aimGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0E7C86" stopOpacity="0.15" />
                  <stop offset="45%" stopColor="#0E7C86" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#E9C446" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <motion.path
                d="M 233 253 Q 450 165 665 91"
                fill="none"
                stroke="url(#aimGrad)"
                strokeWidth="2"
                strokeDasharray="7 8"
                style={{ pathLength: aimDraw }}
              />
            </motion.svg>

            {/* exact Ahdaverse Runner character + his backpack, scrubbed by scroll */}
            <motion.div
              style={{ left: heroLeft, bottom: heroBottom, rotate: heroRotate, scale: heroScale }}
              className="pointer-events-none absolute z-10 h-[82%] origin-bottom"
            >
              {/* effort streaks (sibling, never inside the clipped sprite SVG) */}
              <motion.div
                style={{ opacity: effortOpacity }}
                className="animate-[streak_pulse_1.1s_ease-in-out_infinite] absolute -left-12 bottom-[12%] flex flex-col gap-3"
              >
                <span className="block h-[3px] w-10 rounded-full bg-[#0E7C86]/60" />
                <span className="block h-[3px] w-14 rounded-full bg-[#E9C446]/80" />
                <span className="block h-[2px] w-8 rounded-full bg-[#0E7C86]/45" />
              </motion.div>
              <svg
                viewBox="0 0 266 480"
                className="h-full w-auto drop-shadow-[0_16px_26px_rgba(14,124,134,0.24)]"
              >
                <defs>
                  <clipPath id="static-arm-clip">
                    <rect x="142" y="140" width="110" height="100" />
                  </clipPath>
                </defs>
                {/* whole body/head runs exactly like Ahdaverse Runner */}
                <image
                  href="/images/runner-spritesheet-body.png"
                  x={-runnerFrame * 266}
                  y="0"
                  width="1862"
                  height="480"
                />
                {/* frozen chest & pistol arm from the grip frame — the only
                    still part of the run; translated by the torso offset so
                    it rides the body bounce seamlessly */}
                <g
                  clipPath="url(#static-arm-clip)"
                  transform={`translate(${torsoOffset.x} ${torsoOffset.y})`}
                >
                  <image
                    href="/images/runner-spritesheet.png"
                    x={-GRIP_FRAME * 266}
                    y="0"
                    width="1862"
                    height="480"
                  />
                </g>
                {/* same backpack art used in the runner game & bag opening,
                    pivoting from the shoulder so it moves with his body */}
                <motion.g
                  style={{
                    rotate: packRotate,
                    x: torsoOffset.x,
                    y: packBob + torsoOffset.y,
                    transformOrigin: `${PACK_PIVOT.x}px ${PACK_PIVOT.y}px`,
                  }}
                >
                  <g dangerouslySetInnerHTML={{ __html: backpackSvgContent() }} />
                </motion.g>
                {/* blaster anchored to the fist of the frozen grip block */}
                <RunnerBlaster p={p} offset={torsoOffset} />
              </svg>
            </motion.div>

            {/* phase 1: two-way firefight — Dafanda's bolts + UFO return fire */}
            {Array.from({ length: SHOT_COUNT }, (_, i) => (
              <RunnerShot key={`shot-${i}`} p={p} index={i} />
            ))}
            {UFO_SHOT_TIMES.map((_, i) => (
              <UfoShot key={`ufo-shot-${i}`} p={p} index={i} />
            ))}

            {/* the UFO is defeated: sparks burst before it spirals down */}
            {Array.from({ length: 8 }, (_, i) => (
              <DefeatSpark key={`defeat-${i}`} p={p} index={i} />
            ))}

            {/* phase 2: all 11 certificates + 3 SK shrink into Dafanda and vanish */}
            {ALL_DOCS.map((doc, i) => (
              <FallingDoc key={`${doc.src}-${i}`} p={p} index={i} src={doc.src} />
            ))}

            {/* phase 3: cutscene light beam leading to the backpack close-up */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: cutsceneOpacity }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
            >
              <motion.div
                style={{ scaleY: cutsceneScale }}
                className="absolute bottom-0 left-1/2 h-[130%] w-[150%] -translate-x-1/2 origin-bottom bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,247,204,0.95)_0%,rgba(233,196,70,0.55)_28%,rgba(14,124,134,0.28)_55%,transparent_78%)]"
              />
              <motion.div
                style={{ scaleX: cutsceneScale }}
                className="absolute inset-x-0 bottom-0 h-[2px] origin-center bg-[linear-gradient(90deg,transparent,#E9C446,#0E7C86,#E9C446,transparent)]"
              />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ opacity: whiteout }}
              className="pointer-events-none absolute inset-0 z-40 bg-[#FFFDF6]"
            />

            {/* functional mechanic hint — top-left inside the game board */}
            <div className="pointer-events-none absolute left-4 top-4 z-50 flex items-center gap-1.5 rounded-full border border-[#0E7C86]/25 bg-[#FAFAF8]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#0E7C86] shadow-sm backdrop-blur-sm">
              <span>SCROLL</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                ↓
              </motion.span>
            </div>

            {/* bottom chase HUD */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 px-5 pb-4">
              <div className="mb-1.5 flex items-center justify-start font-mono text-[10px] tracking-[0.22em] text-[#0E7C86]">
                <span>{percent}%</span>
              </div>
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#1A1B19]/10">
                <motion.div
                  style={{ scaleX: p }}
                  className="h-full w-full origin-left rounded-full bg-[#0E7C86]"
                />
              </div>
            </div>

            {/* tap the backpack: only then does the archive page come into existence */}
            {bagReady ? <BagOpening onComplete={goToCertificates} /> : null}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
