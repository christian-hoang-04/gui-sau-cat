import { motion } from 'framer-motion';
import { Calendar, Quote } from 'lucide-react';
import type { StoryData } from '../data/storyData';
import { SafeImage } from './SafeImage';

interface ActGoldenChaptersProps {
  intro: StoryData['goldenIntro'];
  chapters: StoryData['goldenChapters'];
}

export function ActGoldenChapters({ intro, chapters }: ActGoldenChaptersProps) {
  return (
    <section
      id="act-chapters"
      className="relative w-full overflow-x-clip px-5 py-20 sm:px-8 sm:py-28"
      style={{
        background:
          'linear-gradient(180deg, #0E111A 0%, #14121C 45%, #18141E 100%)',
      }}
    >
      {/* Subtle warm radial glow accents */}
      <div
        className="pointer-events-none absolute -left-24 top-32 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(232,201,143,0.35), transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-40 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(216,156,146,0.32), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Section Intro */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-16 max-w-2xl text-center sm:mb-24"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
            {intro.eyebrow}
          </p>
          <h2
            className="font-display font-medium text-ivory"
            style={{
              fontSize: 'clamp(1.85rem, 5.2vw, 3rem)',
              lineHeight: 1.28,
            }}
          >
            <span className="wavy-gold-underline">{intro.title}</span>
          </h2>
          <p className="mt-5 font-letter text-base text-ivory-muted sm:text-lg">
            {intro.lead}
          </p>
        </motion.div>

        {/* Editorial Spreads */}
        <div className="space-y-20 sm:space-y-28">
          {chapters.map((chapter, idx) => {
            if (chapter.layout === 'centered-quote' || !chapter.photo) {
              return (
                <motion.article
                  key={chapter.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-warm mx-auto max-w-3xl rounded-3xl px-6 py-10 text-center sm:px-10 sm:py-12"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-champagne/10 px-3 py-1 text-[11px] font-medium tracking-[0.12em] text-champagne-bright uppercase">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{chapter.date}</span>
                    </span>
                    <span className="text-xs font-medium tracking-[0.12em] text-rosegold uppercase">
                      0{idx + 1} · {chapter.chapterTag}
                    </span>
                  </div>

                  <h3
                    className="font-display font-medium text-ivory"
                    style={{
                      fontSize: 'clamp(1.48rem, 4vw, 2.15rem)',
                      lineHeight: 1.3,
                    }}
                  >
                    {chapter.title}
                  </h3>

                  <div className="mx-auto mt-4 max-w-xl space-y-3 font-letter text-[0.98rem] text-ivory/88 sm:text-[1.04rem]">
                    {chapter.body.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>

                  {chapter.highlights && chapter.highlights.length > 0 && (
                    <div className="mt-8 grid gap-3.5 sm:grid-cols-3">
                      {chapter.highlights.map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-champagne/20 bg-midnight/45 px-4 py-4"
                        >
                          <p className="tabular-nums font-display text-lg font-semibold text-champagne-bright sm:text-xl">
                            {item.value}
                          </p>
                          <p className="mt-1 text-xs leading-snug text-ivory-muted">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.article>
              );
            }

            const imageLeft = chapter.layout === 'image-left';
            return (
              <motion.article
                key={chapter.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                {/* Photo frame */}
                <div
                  className={`md:col-span-6 ${
                    imageLeft ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  <div className="relative mx-auto max-w-[440px]">
                    {/* Subtle gold offset border */}
                    <div
                      className={`pointer-events-none absolute -inset-2 rounded-2xl border border-champagne/18 ${
                        imageLeft
                          ? 'translate-x-2 translate-y-2'
                          : '-translate-x-2 translate-y-2'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="relative overflow-hidden rounded-xl border border-ivory/10 bg-[#1B1722] shadow-[0_22px_50px_-16px_rgba(0,0,0,0.68)]">
                      <SafeImage
                        photo={chapter.photo}
                        tone="warm"
                        imgClassName="transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                </div>

                {/* Story copy */}
                <div
                  className={`md:col-span-6 ${
                    imageLeft ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-champagne/10 px-3 py-1 text-[11px] font-medium tracking-[0.12em] text-champagne-bright uppercase">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{chapter.date}</span>
                    </span>
                    <span className="text-xs font-medium tracking-[0.12em] text-rosegold uppercase">
                      0{idx + 1} · {chapter.chapterTag}
                    </span>
                  </div>

                  <h3
                    className="font-display font-medium text-ivory"
                    style={{
                      fontSize: 'clamp(1.5rem, 4vw, 2.15rem)',
                      lineHeight: 1.3,
                    }}
                  >
                    {chapter.title}
                  </h3>

                  {chapter.subtitle && (
                    <p className="mt-2 font-letter text-sm italic text-champagne/85">
                      {chapter.subtitle}
                    </p>
                  )}

                  <div className="mt-4 space-y-3.5 font-letter text-[0.98rem] text-ivory/88 sm:text-[1.04rem]">
                    {chapter.body.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>

                  {chapter.quote && (
                    <blockquote className="mt-6 rounded-xl border-l-2 border-champagne/65 bg-ivory/[0.04] px-5 py-4">
                      <Quote
                        className="mb-1.5 h-4 w-4 text-champagne/75"
                        aria-hidden="true"
                      />
                      <p className="font-letter text-[0.98rem] italic text-champagne-bright/95">
                        “{chapter.quote.text}”
                      </p>
                      {chapter.quote.attribution && (
                        <footer className="mt-2 text-xs text-ivory-muted">
                          — {chapter.quote.attribution}
                        </footer>
                      )}
                    </blockquote>
                  )}

                  {chapter.note && (
                    <p className="mt-4 font-script text-xl text-rosegold-bright/90">
                      {chapter.note}
                    </p>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
