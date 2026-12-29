"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { certificates, skDocuments } from "@/data/site-data";
import { backpackFrontSvgContent } from "@/lib/runner-gear";

const ALL_DOCS = [
  ...certificates.map((c) => c.image),
  ...skDocuments.map((s) => s.pages[0]),
];

const SMOKE = Array.from({ length: 11 }, (_, i) => ({
  dx: (i % 2 === 0 ? -1 : 1) * (18 + (i * 13) % 78),
  dy: -30 - ((i * 29) % 95),
  size: 34 + (i % 4) * 14,
  delay: 0.04 * i,
  warm: i % 3 === 0,
}));

/**
 * Interactive finish of the rescue: a close-up of the exact same backpack
 * Dafanda wore while running. Tap it -> flap opens -> smoke billows out ->
 * all 14 documents burst out and fly downward, leading into the archive.
 */
export function BagOpening({ onComplete }: { onComplete: () => void }) {
  const [opened, setOpened] = useState(false);
  const doneRef = useRef(false);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    window.setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      onComplete();
    }, 1650);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.55 }}
      className="absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,253,246,0.92),rgba(242,241,237,0.96)_60%,rgba(233,231,223,0.98)_100%)]"
    >
      {/* soft light halo behind the bag */}
      <motion.div
        animate={
          opened
            ? { scale: [1, 1.7, 1.2], opacity: [0.4, 0.9, 0.25] }
            : { scale: [0.95, 1.06, 0.95], opacity: [0.3, 0.55, 0.3] }
        }
        transition={{ duration: opened ? 1.2 : 2.6, repeat: opened ? 0 : Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.45),rgba(14,124,134,0.14),transparent_72%)] blur-xl"
      />

      {/* tap pulse ring — visual affordance only, no caption */}
      {!opened ? (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute h-[240px] w-[240px] rounded-full border-2 border-[#0E7C86]/40"
        />
      ) : null}

      {/* the backpack — same SVG art as on Dafanda's back, zoomed in */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Buka tas ransel Dafanda"
        className="relative z-20 cursor-pointer rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C86]"
      >
        <motion.div
          animate={
            opened
              ? { scale: [1, 1.06, 0.96], y: [0, -6, 8], rotate: [0, -2, 2] }
              : { scale: [1, 1.035, 1], y: [0, -5, 0] }
          }
          transition={{
            duration: opened ? 0.75 : 2.4,
            repeat: opened ? 0 : Infinity,
            ease: "easeInOut",
          }}
        >
          <svg viewBox="0 0 160 220" className="h-[min(56vh,330px)] w-auto drop-shadow-[0_24px_32px_rgba(26,27,25,0.22)]">
            <AnimatePresence mode="sync">
              <motion.g
                key={opened ? "open" : "closed"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                dangerouslySetInnerHTML={{ __html: backpackFrontSvgContent({ open: opened }) }}
              />
            </AnimatePresence>
          </svg>
        </motion.div>
      </button>

      {/* smoke billowing out of the open bag */}
      {opened
        ? SMOKE.map((s, i) => (
            <motion.span
              key={`smoke-${i}`}
              aria-hidden="true"
              initial={{ x: 0, y: -108, scale: 0.15, opacity: 0 }}
              animate={{
                x: s.dx,
                y: -108 + s.dy,
                scale: [0.15, 1.15, 2.2],
                opacity: [0, 0.82, 0],
              }}
              transition={{ duration: 1.25, delay: s.delay, ease: "easeOut" }}
              style={{ width: s.size, height: s.size }}
              className={`pointer-events-none absolute z-30 rounded-full blur-[5px] ${
                s.warm ? "bg-[#E9C446]/65" : "bg-[#C7C4BA]/80"
              }`}
            />
          ))
        : null}

      {/* all 14 documents appear from the bag and fly downward */}
      {opened
        ? ALL_DOCS.map((src, i) => {
            const spread = ((i % 7) - 3) * 34;
            return (
              <motion.div
                key={`fly-${i}`}
                aria-hidden="true"
                initial={{ x: 0, y: -100, scale: 0.18, opacity: 0, rotate: 0 }}
                animate={{
                  x: [0, spread * 0.5, spread * 1.7],
                  y: [-100, -160, 460],
                  scale: [0.18, 0.72, 0.5],
                  opacity: [0, 1, 1, 0],
                  rotate: (i % 2 === 0 ? -1 : 1) * (18 + (i % 5) * 14),
                }}
                transition={{
                  duration: 1.15,
                  delay: 0.1 + i * 0.032,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute z-40 -ml-9 -mt-6 h-14 w-16 overflow-hidden rounded-md border-2 border-[#FAFAF8] bg-[#FAFAF8] shadow-[0_14px_26px_rgba(26,27,25,0.2)]"
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </motion.div>
            );
          })
        : null}
    </motion.div>
  );
}
