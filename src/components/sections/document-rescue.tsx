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
import { ArrowDown } from "lucide-react";

import { useUnlock } from "@/components/providers/unlock-provider";

/* ------------------------------------------------------------------ *
 *  Post-game sequence: Ahdaverse Runner is now rusak / unplayable.
 *  Scrolling pulls the stolen achievement documents out of the alien
 *  UFO and back to Dafanda, then unlocks the Dokumen Pencapaian
 *  archive directly beneath the minigame section.
 * ------------------------------------------------------------------ */

const STOLEN_DOCS = [
  "/images/certificates/01-technofest-2025.jpg",
  "/images/certificates/04-panitia-fik-got-talent-2025.jpg",
  "/images/certificates/08-proxocoris-2026.jpg",
  "/images/certificates/10-juara-3-indoneris-2026.jpg",
];

const STARS = Array.from({ length: 44 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 19) % 86}%`,
  size: i % 7 === 0 ? 2.4 : 1.4,
  delay: (i % 9) * 0.22,
  warm: i % 6 === 0,
}));

/* exact frames used by Ahdaverse Runner (runner-spritesheet.png) */
const RUN_FRAMES = [0, 1, 2, 4, 5, 6];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/** One certificate that detaches from the alien beam and flies into
 *  Dafanda's hands as the visitor scrolls. */
function RescueDoc({
  p,
  index,
  src,
}: {
  p: MotionValue<number>;
  index: number;
  src: string;
}) {
  const start = 0.08 + index * 0.19;
  const end = start + 0.28;
  const travel = useTransform(p, (v) => smooth((v - start) / (end - start)));

  const left = useTransform(travel, (t) => {
    const from = 66 + index * 1.8;
    const to = 43 + index * 2.6;
    return `${from + (to - from) * t}%`;
  });
  const top = useTransform(travel, (t) => {
    const from = 34 + index * 2.2;
    const to = 58 + index * 2.2;
    // gentle upward arc so the document swoops rather than slides linearly
    const arc = Math.sin(Math.PI * t) * 10;
    return `${from + (to - from) * t - arc}%`;
  });
  const rotate = useTransform(travel, (t) => -14 + 22 * t - 8 * Math.sin(Math.PI * t));
  const scale = useTransform(travel, (t) => 0.78 + 0.28 * t);
  const opacity = useTransform(p, (v) => {
    if (v < start - 0.04) return 0;
    if (v < start + 0.06) return clamp01((v - (start - 0.04)) / 0.1);
    if (v > 0.92) return clamp01(1 - (v - 0.92) / 0.08) * 0.7 + 0.3;
    return 1;
  });
  const glow = useTransform(travel, (t) => 0.35 + 0.55 * Math.sin(Math.PI * t));

  return (
    <motion.div
      style={{ left, top, rotate, scale, opacity }}
      className="pointer-events-none absolute z-20 -ml-10 -mt-7 w-20 overflow-hidden rounded-lg border-2 border-[#FAFAF8] bg-[#FAFAF8] shadow-[0_12px_30px_rgba(26,27,25,0.22)] sm:w-24"
    >
      <motion.div
        style={{ opacity: glow }}
        className="pointer-events-none absolute -inset-1 -z-10 rounded-xl bg-[#E9C446]/60 blur-md"
      />
      <div className="relative aspect-[1755/1240] w-full overflow-hidden bg-[#E9E7DF]">
        <Image
          src={src}
          alt="Dokumen pencapaian yang diambil kembali"
          fill
          sizes="96px"
          className="object-cover"
        />
      </div>
      <motion.div
        style={{ opacity: travel }}
        className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0E7C86] text-[10px] font-bold text-[#FAFAF8]"
      >
        ✓
      </motion.div>
    </motion.div>
  );
}

export function DocumentRescue() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { unlock } = useUnlock();
  const [percent, setPercent] = useState(0);
  const [runnerFrame, setRunnerFrame] = useState(0);
  const unlockedRef = useRef(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  // spring smoothing keeps every scroll step buttery without reversing the
  // direction of the scrub when the user stops scrolling
  const p = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 24,
    mass: 0.6,
    restDelta: 0.0005,
  });

  useMotionValueEvent(p, "change", (v) => {
    const clamped = clamp01(v);
    const next = Math.round(clamped * 100);
    setPercent((prev) => (prev === next ? prev : next));
    const frame = Math.floor(clamped * 48) % RUN_FRAMES.length;
    setRunnerFrame((prev) => (prev === frame ? prev : frame));
    if (v >= 0.92 && !unlockedRef.current) {
      unlockedRef.current = true;
      unlock(1);
    }
  });

  useEffect(() => {
    if (!unlockedRef.current && scrollYProgress.get() >= 0.92) {
      unlockedRef.current = true;
      unlock(1);
    }
  }, [scrollYProgress, unlock]);

  /* --- UFO drifts steadily farther away, then bolts off at the very end --- */
  const ufoLeft = useTransform(
    p,
    (v) => `${64 + 12 * clamp01(v / 0.82) + 16 * clamp01((v - 0.82) / 0.18)}%`
  );
  const ufoTop = useTransform(
    p,
    (v) => `${18 - 8 * clamp01(v / 0.82) - 28 * clamp01((v - 0.82) / 0.18)}%`
  );
  const ufoRotate = useTransform(p, [0, 0.82, 1], [-5, 7, 24]);
  const ufoOpacity = useTransform(p, [0.9, 0.99], [1, 0]);
  const beamOpacity = useTransform(p, [0, 0.6, 0.94], [0.95, 0.68, 0]);

  /* --- Runner strains forward across the long chase --- */
  const heroLeft = useTransform(
    p,
    (v) => `${2 + 12 * clamp01(v / 0.85) + 3 * clamp01((v - 0.85) / 0.15)}%`
  );
  const heroBottom = useTransform(
    p,
    (v) => `${-3 + 2 * clamp01(v / 0.85) + 1 * clamp01((v - 0.85) / 0.15)}%`
  );
  const heroRotate = useTransform(p, [0, 0.6, 1], [-7, 1, 4]);
  const heroScale = useTransform(p, [0, 0.85, 1], [0.9, 1.0, 1.04]);
  const effortOpacity = useTransform(p, [0, 0.35, 0.92], [0.25, 0.75, 1]);

  /* --- glitch / broken-game surface fades as the rescue takes over --- */
  const glitchOpacity = useTransform(p, [0, 0.08, 0.3], [0.75, 0.35, 0.06]);
  const introOpacity = useTransform(p, [0, 0.05, 0.11], [1, 1, 0]);
  const reachOpacity = useTransform(p, [0.08, 0.35, 0.88, 0.97], [0, 0.9, 0.9, 0]);
  const doneOpacity = useTransform(p, [0.9, 0.96], [0, 1]);
  const donePointer = useTransform(p, (v) => (v >= 0.9 ? "auto" : "none"));
  const wordmarkX = useTransform(p, [0, 1], [80, -150]);
  const reachPath = useTransform(p, [0.08, 0.94], [0, 1]);

  return (
    <div ref={trackRef} className="relative h-[860vh]">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] min-h-[560px] flex-col justify-center">
        <div className="relative mx-auto w-full max-w-5xl">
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

            {/* broken-game glitch bars */}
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

            {/* alien UFO + tractor beam */}
            <motion.div
              style={{ left: ufoLeft, top: ufoTop, rotate: ufoRotate, opacity: ufoOpacity }}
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
                <div className="animate-[ufo_float_4.5s_ease-in-out_infinite] w-[190px] drop-shadow-[0_14px_24px_rgba(26,27,25,0.18)]">
                  <svg viewBox="0 0 220 130" fill="none" className="w-full">
                    {/* glass dome */}
                    <path
                      d="M64 66 C64 28 82 12 110 12 C138 12 156 28 156 66 Z"
                      fill="#FAFAF8"
                      fillOpacity="0.55"
                      stroke="#0E7C86"
                      strokeWidth="2"
                    />
                    {/* two worried aliens inside the dome */}
                    <g>
                      <ellipse cx="92" cy="44" rx="14" ry="15" fill="#0E7C86" />
                      <ellipse cx="126" cy="44" rx="14" ry="15" fill="#2FB3BD" />
                      <ellipse cx="92" cy="45" rx="9" ry="7" fill="#FAFAF8" />
                      <ellipse cx="126" cy="45" rx="9" ry="7" fill="#FAFAF8" />
                      <circle cx="90" cy="45" r="3.4" fill="#1A1B19" />
                      <circle cx="128" cy="45" r="3.4" fill="#1A1B19" />
                      <path d="M87 54 Q92 50 97 54" stroke="#1A1B19" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M121 54 Q126 50 131 54" stroke="#1A1B19" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M88 28 L84 18" stroke="#0E7C86" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="M130 28 L134 18" stroke="#2FB3BD" strokeWidth="1.6" strokeLinecap="round" />
                      <circle cx="84" cy="17" r="2.2" fill="#E9C446" />
                      <circle cx="134" cy="17" r="2.2" fill="#E9C446" />
                    </g>
                    <path d="M76 52 C78 34 88 24 99 21" stroke="#72B4BA" strokeWidth="2.5" strokeLinecap="round" />
                    {/* saucer */}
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

            {/* glowing reach beam from Dafanda's raised hand to the UFO */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              style={{ opacity: reachOpacity }}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <linearGradient id="reachGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0E7C86" stopOpacity="0" />
                  <stop offset="45%" stopColor="#0E7C86" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#E9C446" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <motion.path
                d="M 280 215 Q 500 165 700 150"
                fill="none"
                stroke="url(#reachGrad)"
                strokeWidth="2"
                strokeDasharray="7 8"
                style={{ pathLength: reachPath }}
              />
            </motion.svg>

            {/* exact Ahdaverse Runner character — the very same sprite sheet
                and run frames, with the stride scrubbed by the long scroll */}
            <motion.div
              style={{ left: heroLeft, bottom: heroBottom, rotate: heroRotate, scale: heroScale }}
              className="pointer-events-none absolute z-10 h-[82%] origin-bottom"
            >
              {/* effort streaks intensify as the chase gets harder */}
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
                <image
                  href="/images/runner-spritesheet.png"
                  x={-RUN_FRAMES[runnerFrame] * 266}
                  y="0"
                  width="1862"
                  height="480"
                />
              </svg>
            </motion.div>

            {/* the stolen documents flying home, one by one */}
            {STOLEN_DOCS.map((src, i) => (
              <RescueDoc key={src} p={p} index={i} src={src} />
            ))}

            {/* intro caption — fades away as soon as the rescue begins */}
            <motion.div
              style={{ opacity: introOpacity }}
              className="pointer-events-none absolute inset-x-0 bottom-[76px] z-30 flex flex-col items-center gap-1 px-6 text-center"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8F6F18]">
                Alien kabur makin jauh · dokumen masih di tangannya
              </p>
              <p className="flex items-center gap-2 font-condensed text-2xl uppercase tracking-wide text-[#1A1B19] sm:text-3xl">
                Scroll terus, bantu Dafa mengejar
                <ArrowDown className="h-5 w-5 text-[#0E7C86]" />
              </p>
            </motion.div>

            {/* success caption + direct handoff to Dokumen Pencapaian */}
            <motion.div
              style={{ opacity: doneOpacity, pointerEvents: donePointer }}
              className="absolute right-8 top-[38%] z-30 flex max-w-[42%] flex-col items-start gap-3 text-left sm:right-12"
            >
              <p className="font-display text-xl font-extrabold leading-snug text-[#0E7C86] sm:text-2xl">
                Dokumen Pencapaian sudah berhasil diambil kembali
              </p>
              <a
                href="#certificates"
                data-cursor="GO"
                className="pointer-events-auto rounded-full border border-[#0E7C86]/35 bg-[#0E7C86]/10 px-6 py-2 font-mono text-[11px] tracking-[0.22em] text-[#0E7C86] transition hover:bg-[#0E7C86]/20"
              >
                BUKA DOKUMEN PENCAPAIAN ↓
              </a>
            </motion.div>

            {/* bottom recovery HUD */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-4">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#5F625C]">
                <span>USAHA MENGEJAR ALIEN</span>
                <span className="text-[#0E7C86]">{percent}%</span>
              </div>
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#1A1B19]/10">
                <motion.div
                  style={{ scaleX: p }}
                  className="h-full w-full origin-left rounded-full bg-[#0E7C86]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
