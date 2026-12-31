import { motion } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';
import type { StoryData } from '../data/storyData';
import { StarfieldCanvas } from './StarfieldCanvas';

interface ActPrologueProps {
  data: StoryData['prologue'];
  yearFrom: string;
  yearTo: string;
  onStart: () => void;
}

export function ActPrologue({
  data,
  yearFrom,
  yearTo,
  onStart,
}: ActPrologueProps) {
  return (
    <section
      id="act-prologue"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-x-clip px-5 py-24 text-center sm:px-8"
      style={{
        background:
          'radial-gradient(ellipse 85% 60% at 50% 24%, rgba(56, 38, 52, 0.52) 0%, rgba(14, 17, 26, 0.96) 58%, #0E111A 100%)',
      }}
    >
      {/* Subtle drifting starlight & champagne dust */}
      <div className="pointer-events-none absolute inset-0">
        <StarfieldCanvas density="prologue" />
      </div>

      {/* Soft ambient radial candle glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-[38%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl sm:h-[480px] sm:w-[480px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,201,143,0.28) 0%, rgba(216,156,146,0.12) 48%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
        {/* Year pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-champagne/30 bg-champagne/10 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-champagne-bright uppercase"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">
            {yearFrom} — {yearTo}
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 text-xs font-normal tracking-[0.14em] text-ivory-muted uppercase sm:text-sm"
        >
          {data.eyebrow}
        </motion.p>

        {/* Vietnamese-safe Playfair Display headline with generous leading */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-medium tracking-tight text-ivory"
          style={{
            fontSize: 'clamp(2.2rem, 8vw, 4.6rem)',
            lineHeight: 1.28,
          }}
        >
          <span className="block text-[0.62em] font-normal italic text-ivory/90">
            {data.title}
          </span>
          <span className="mt-1 inline-block bg-gradient-to-r from-champagne-bright via-ivory to-rosegold-bright bg-clip-text py-0.5 text-transparent">
            {data.highlightName}
          </span>
        </motion.h1>

        {/* Delicate nickname nod (sâu cát · Mun · 🥺) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.28 }}
          className="mt-3 inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-champagne/85"
        >
          <span className="font-script text-lg text-rosegold-bright">
            {data.nicknameBadge}
          </span>
        </motion.div>

        {/* Delicate hairline divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="my-6 flex items-center gap-3"
          aria-hidden="true"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-champagne/60" />
          <span className="h-1.5 w-1.5 rotate-45 bg-champagne/80" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-champagne/60" />
        </motion.div>

        {/* Hero portrait medallion */}
        {data.heroPhoto && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 h-28 w-28 overflow-hidden rounded-full border border-champagne/45 bg-[#1B1722] p-1 shadow-[0_14px_42px_rgba(232,201,143,0.22)] sm:h-32 sm:w-32"
          >
            <img
              src={data.heroPhoto.src}
              alt={data.heroPhoto.alt}
              loading="eager"
              decoding="async"
              style={{ objectPosition: data.heroPhoto.objectPosition || '58% 22%' }}
              className="h-full w-full rounded-full object-cover"
            />
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-lg font-letter text-[0.98rem] leading-relaxed text-ivory-muted sm:text-[1.06rem]"
        >
          {data.subtitle}
        </motion.p>

        {/* Primary tactile CTA >= 50px height */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-col items-center gap-3.5"
        >
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-champagne/55 bg-gradient-to-b from-champagne/25 to-champagne/10 px-7 py-3 text-sm font-medium tracking-wide text-champagne-bright shadow-[0_14px_38px_-10px_rgba(232,201,143,0.42)] transition-all duration-300 hover:border-champagne hover:from-champagne/35 hover:to-champagne/15 active:scale-[0.98] sm:px-8 sm:text-[0.95rem]"
          >
            <span>{data.ctaLabel}</span>
            <ChevronDown
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </button>

          <p className="text-xs text-ivory-muted/75">{data.secondaryNote}</p>
        </motion.div>
      </div>

      {/* Bottom scroll cue */}
      <button
        type="button"
        onClick={onStart}
        aria-label="Cuộn xuống chương tiếp theo"
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        className="animate-scroll-cue absolute left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full text-champagne/70 transition-colors hover:text-champagne-bright"
      >
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </button>
    </section>
  );
}
