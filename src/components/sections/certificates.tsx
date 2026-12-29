"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Maximize2,
  X,
} from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { certificates, skDocuments } from "@/data/site-data";

const SK_DRIVE_URL =
  "https://drive.google.com/drive/folders/16wNWmMRjNktheVtFz0Yx2LsaRXDYyOKr?usp=sharing";

type CardDoc = {
  title: string;
  issuer: string;
  year: string;
  category?: string;
  number?: string;
  images: string[];
  driveUrl?: string;
};

const certCards: CardDoc[] = certificates.map((c) => ({
  title: c.title,
  issuer: c.issuer,
  year: c.year,
  category: c.category,
  images: [c.image],
}));

/* SK: only the front page is previewed; clicking opens the Google Drive folder. */
const skCards: CardDoc[] = skDocuments.map((s) => ({
  title: s.title,
  issuer: s.issuer,
  year: s.year,
  number: s.number,
  images: [s.pages[0]],
  driveUrl: SK_DRIVE_URL,
}));

/** Interactive card placed on a fixed downward-curving arc.
 *  `offset` is the signed distance from the centered card, so the shape of the
 *  curve stays identical on every navigation step (never flattens or flips). */
function DocCard({
  doc,
  offset,
  onOpen,
}: {
  doc: CardDoc;
  offset: number;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 160, damping: 18, mass: 0.4 });
  const rotateY = useSpring(ry, { stiffness: 160, damping: 18, mass: 0.4 });
  const d = Math.min(3, Math.abs(offset));
  const dir = Math.sign(offset);
  // centre high, sides curve steadily downward
  const arcY = 12 * d + 6 * d * d;
  const arcRotate = dir * d * 4.5;
  const focused = offset === 0 || hovered;

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-ny * 8);
    ry.set(nx * 9);
  };
  const onMouseLeave = () => {
    setHovered(false);
    rx.set(0);
    ry.set(0);
  };

  const open = () => {
    if (doc.driveUrl) {
      window.open(doc.driveUrl, "_blank", "noopener,noreferrer");
    } else {
      onOpen();
    }
  };

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      animate={{
        scale: hovered ? 1 : 1 - 0.055 * d,
        opacity: hovered ? 1 : 1 - 0.14 * d,
        rotate: hovered ? 0 : arcRotate,
        y: hovered ? arcY - 10 : arcY,
      }}
      transition={{ type: "spring", stiffness: 170, damping: 20, mass: 0.5 }}
      className="group relative flex w-[80vw] max-w-[340px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-arcade-line bg-white shadow-[0_22px_50px_-24px_rgba(26,27,25,0.26)]"
    >
      <button
        type="button"
        onClick={open}
        aria-label={doc.driveUrl ? `Buka ${doc.title} di Google Drive` : `Perbesar ${doc.title}`}
        className="relative flex h-[230px] sm:h-[250px] w-full items-center justify-center overflow-hidden bg-[#FAFAF8] p-3"
      >
        <Image
          src={doc.images[0]}
          alt={doc.title}
          fill
          sizes="(max-width: 640px) 80vw, 340px"
          className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#1A1B19]/75 text-[#FAFAF8] opacity-0 transition group-hover:opacity-100">
          {doc.driveUrl ? <ExternalLink className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </span>
      </button>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {doc.category || doc.number ? (
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0E7C86]">
            {doc.category ?? doc.number}
          </p>
        ) : null}
        <h3 className="mt-1 font-condensed text-xl uppercase leading-tight tracking-wide text-[#1A1B19]">
          {doc.title}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5F625C]">
          {doc.issuer} · {doc.year}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A7C74]">
            {doc.driveUrl ? "Google Drive" : doc.year}
          </span>
          <button
            type="button"
            onClick={open}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7C86] px-4 py-1.5 text-xs font-medium text-[#FAFAF8] transition hover:bg-[#0B646D]"
          >
            {doc.driveUrl ? "Buka di Drive" : "Lihat"}
            {doc.driveUrl ? (
              <ExternalLink className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/** One self-contained infinite-looping document carousel. */
function DocCarousel({
  cards,
  title,
  icon: Icon,
}: {
  cards: CardDoc[];
  title: string;
  icon: typeof Award;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const recenterTimer = useRef<number | null>(null);
  const [inView, setInView] = useState(false);

  const n = cards.length;
  /* Three copies so a full set of cards sits on both the left and the right
     from the very first frame — no empty side at the start. */
  const looped = useMemo(() => [...cards, ...cards, ...cards], [cards]);
  const mid = n; // physical index of the first card in the middle copy
  const [pos, setPos] = useState(mid); // physical index currently centered
  const active = ((pos % n) + n) % n;
  const activeDoc = cards[active];

  /* Scroll to a physical card index, centering it in the track.
     Uses layout offsets (not transformed rects) so the curved arc never
     shifts the centering math. */
  const scrollToPos = useCallback((physical: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    const child = track?.children[physical] as HTMLElement | undefined;
    if (!track || !child) return;
    const target = child.offsetLeft + child.offsetWidth / 2 - track.clientWidth / 2;
    track.scrollTo({ left: target, behavior });
  }, []);

  /* Start centered on the middle copy's first card on mount. */
  useEffect(() => {
    setPos(mid);
    const raf = requestAnimationFrame(() => scrollToPos(mid, "auto"));
    return () => cancelAnimationFrame(raf);
  }, [mid, scrollToPos]);

  /* Only the carousel currently on screen responds to arrow keys. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* After any scroll settles, if we drifted into an outer copy, jump silently
     to the equivalent card in the middle copy so the loop is endless. */
  const onTrackScroll = useCallback(() => {
    if (recenterTimer.current) window.clearTimeout(recenterTimer.current);
    recenterTimer.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track || !track.children.length) return;
      const viewCenter = track.scrollLeft + track.clientWidth / 2;
      let closest = mid;
      let best = Infinity;
      for (let i = 0; i < track.children.length; i++) {
        const el = track.children[i] as HTMLElement;
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - viewCenter);
        if (d < best) {
          best = d;
          closest = i;
        }
      }
      const canonical = mid + (((closest % n) + n) % n);
      if (closest !== canonical) {
        scrollToPos(canonical, "auto");
      }
      setPos(canonical);
    }, 140);
  }, [mid, n, scrollToPos]);

  useEffect(() => () => {
    if (recenterTimer.current) window.clearTimeout(recenterTimer.current);
  }, []);

  const step = useCallback(
    (delta: number) => {
      const next = pos + delta;
      setPos(next);
      scrollToPos(next, "smooth");
    },
    [pos, scrollToPos]
  );

  const goToIndex = useCallback(
    (i: number) => {
      const target = mid + i;
      setPos(target);
      scrollToPos(target, "smooth");
    },
    [mid, scrollToPos]
  );

  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, step]);

  return (
    <div ref={rootRef} className="relative">
      {/* sub-heading for this document group */}
      <div className="mb-2 flex items-center justify-center gap-2.5">
        <Icon className="h-4 w-4 text-[#0E7C86]" />
        <h3 className="font-condensed text-2xl uppercase tracking-wide text-[#1A1B19]">
          {title}
        </h3>
        <span className="font-mono text-[11px] text-[#7A7C74]">{n}</span>
      </div>

      {/* infinite looping carousel */}
      <motion.div className="relative mt-6">
        <div
          ref={trackRef}
          onScroll={onTrackScroll}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto overflow-y-hidden px-[calc(50%-40vw)] pb-28 pt-8 sm:px-[calc(50%-170px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ perspective: 1200 }}
        >
          {looped.map((doc, i) => (
            <DocCard
              key={`${title}-${i}`}
              doc={doc}
              offset={i - pos}
              onOpen={() => setLightbox(true)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Sebelumnya"
          className="absolute left-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:left-4"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Berikutnya"
          className="absolute right-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:right-4"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </motion.div>

      {/* counter */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5F625C]">
          {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-1.5">
          {cards.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ke dokumen ${i + 1}`}
              onClick={() => goToIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === active ? "w-5 bg-[#0E7C86]" : "w-1.5 bg-[#CECEC7] hover:bg-[#0E7C86]/60"
              }`}
            />
          ))}
        </div>
      </div>

      {/* lightbox — certificates only (SK opens Drive instead) */}
      <AnimatePresence>
        {lightbox && activeDoc && !activeDoc.driveUrl ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1A1B19]/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightbox(false)}
              aria-label="Tutup"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#FAFAF8]/25 bg-[#1A1B19]/60 text-[#FAFAF8] transition hover:bg-[#FAFAF8] hover:text-[#1A1B19]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[88vh] w-full max-w-5xl flex-col items-center gap-3"
            >
              <div className="relative aspect-[3/2] w-full max-h-[80vh]">
                <Image
                  src={activeDoc.images[0]}
                  alt={activeDoc.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1000px"
                  className="object-contain"
                />
              </div>
              <p className="text-center font-condensed text-lg uppercase tracking-wide text-[#FAFAF8]">
                {activeDoc.title}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Certificates() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });
  const glowY = useTransform(smoothScroll, [0, 1], ["14%", "-14%"]);
  const glowOpacity = useTransform(
    smoothScroll,
    [0, 0.4, 0.7, 1],
    [0, 0.85, 0.85, 0]
  );
  const carouselY = useTransform(smoothScroll, [0, 1], [22, -22]);

  // Entrance reveal: as this page scrolls into view, a centre line widens
  // outward to the left and right and the content unfolds from the middle.
  const { scrollYProgress: entryProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.95", "start 0.32"],
  });
  const entry = useSpring(entryProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.5,
  });
  const unfoldClip = useTransform(entry, (v) => {
    const t = Math.max(0, Math.min(1, v));
    if (t >= 0.96) return "none";
    const side = 50 * (1 - t);
    return `inset(0% ${side}% 0% ${side}%)`;
  });
  const splitLine = useTransform(entry, [0, 0.72], [0, 1]);
  const splitOpacity = useTransform(entry, [0, 0.25, 0.9, 1], [0.3, 1, 1, 0]);
  const unfoldOpacity = useTransform(entry, [0, 0.2], [0.35, 1]);

  return (
    <motion.section
      ref={sectionRef}
      id="certificates"
      className="relative scroll-mt-24 overflow-hidden bg-background py-20"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.10),rgba(14,124,134,0.06),transparent_70%)] blur-3xl"
      />
      {/* centre-out horizontal opening line */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: splitLine, opacity: splitOpacity }}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-center bg-[linear-gradient(90deg,transparent_0%,rgba(14,124,134,0.75)_35%,rgba(233,196,70,0.9)_50%,rgba(14,124,134,0.75)_65%,transparent_100%)]"
      />
      <motion.div
        style={{ clipPath: unfoldClip, opacity: unfoldOpacity }}
        className="container relative z-10"
      >
        <SectionHeading title="Dokumen Pencapaian" />

        {/* Sertifikat first, then Surat Keputusan as you scroll — same carousel mechanism */}
        <motion.div style={{ y: carouselY }} className="mt-10">
          <DocCarousel cards={certCards} title="Sertifikat" icon={Award} />
        </motion.div>

        <motion.div style={{ y: carouselY }} className="mt-20">
          <DocCarousel cards={skCards} title="Surat Keputusan" icon={FileText} />
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
