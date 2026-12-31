import { motion } from 'framer-motion';
import { CloudRain, HeartHandshake, Sparkles, SunMedium } from 'lucide-react';
import type { StoryData } from '../data/storyData';
import { RainCanvas } from './RainCanvas';
import { SafeImage } from './SafeImage';

interface ActStormsProps {
  intro: StoryData['stormsIntro'];
  reflections: StoryData['stormReflections'];
  bridge: StoryData['stormBridge'];
}

/**
 * Act 4 — "Through the Storms" (Honest Atmospheric Contrast).
 * - Smoothly shifts from warm midnight plum (#18141E) to rainy indigo-slate (#0C121C / #1A222E).
 * - Lightweight diagonal rain canvas overlay (disabled under prefers-reduced-motion).
 * - Includes verbatim Messenger exchange cards for the morning of 31/12/2026.
 * - Ends with a warm horizon glow bridge featuring sunset-silhouette.jpg fading back into golden warmth.
 */
export function ActStorms({ intro, reflections, bridge }: ActStormsProps) {
  return (
    <section
      id="act-storms"
      className="relative w-full overflow-x-clip"
      style={{
        background:
          'linear-gradient(180deg, #18141E 0%, #0C121C 14%, #131B28 50%, #1A222E 74%, #2C2122 90%, #18141E 100%)',
      }}
    >
      {/* Rain canvas lives strictly over the stormy core */}
      <div className="pointer-events-none absolute inset-x-0 top-[6%] bottom-[22%] overflow-hidden">
        <RainCanvas />
      </div>

      {/* Cool overcast vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 42% at 50% 35%, rgba(107,127,148,0.12) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-24 sm:px-8 sm:py-32">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-16 max-w-2xl text-center sm:mb-20"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-storm-mist/25 bg-storm-mist/10 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] text-storm-mist uppercase">
            <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{intro.eyebrow}</span>
          </div>

          <h2
            className="font-display font-medium text-ivory"
            style={{
              fontSize: 'clamp(1.85rem, 5.2vw, 3rem)',
              lineHeight: 1.28,
            }}
          >
            {intro.title}
          </h2>
          <p className="mt-4 font-letter text-base leading-relaxed text-storm-mist sm:text-lg">
            {intro.lead}
          </p>
        </motion.div>

        {/* Honest Reflection Cards */}
        <div className="space-y-12 sm:space-y-16">
          {reflections.map((item) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="glass-storm overflow-hidden rounded-2xl p-6 sm:p-8"
            >
              <span className="inline-block text-xs font-medium tracking-[0.14em] text-storm-mist/85 uppercase tabular-nums">
                {item.date}
              </span>
              <h3
                className="mt-2 font-display font-medium text-ivory"
                style={{
                  fontSize: 'clamp(1.38rem, 3.8vw, 1.95rem)',
                  lineHeight: 1.3,
                }}
              >
                {item.title}
              </h3>
              <p className="mt-3 font-letter text-[0.98rem] leading-relaxed text-[#D7E0E8]">
                {item.text}
              </p>

              {/* Verbatim Messenger exchange bubbles */}
              {item.chatExcerpt && item.chatExcerpt.length > 0 && (
                <div className="mt-6 rounded-2xl border border-storm-mist/15 bg-[#0A101A]/75 p-4 sm:p-5">
                  <div className="space-y-2.5">
                    {item.chatExcerpt.map((line, idx) => {
                      const isTam = line.sender === 'tam';
                      return (
                        <div
                          key={idx}
                          className={`flex flex-col ${
                            isTam ? 'items-start' : 'items-end'
                          }`}
                        >
                          <span className="mb-1 px-1 text-[10px] font-medium tracking-[0.06em] text-storm-mist/70">
                            {line.label}
                          </span>
                          <div
                            className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                              isTam
                                ? 'rounded-tl-sm border border-storm-mist/22 bg-[#1B2432] text-ivory'
                                : 'rounded-tr-sm border border-champagne/25 bg-[#2A2226] text-champagne-bright/95'
                            }`}
                          >
                            <span>{line.text}</span>
                            {line.emoji && (
                              <span className="ml-1.5" aria-hidden="true">
                                {line.emoji}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Twin cards: "Điều chúng ta học được" & "Và chúng ta vẫn ở lại" */}
              <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-storm-mist/18 bg-[#0D1420]/65 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-storm-mist uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.lessonTitle}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-ivory/90">
                    {item.lessonText}
                  </p>
                </div>

                <div className="rounded-xl border border-champagne/22 bg-[#231B1C]/55 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-champagne uppercase">
                    <HeartHandshake
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Và chúng ta vẫn ở lại</span>
                  </div>
                  <p className="text-sm leading-relaxed text-ivory/92">
                    {item.stayedText}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Warm Horizon Glow Bridge returning to golden candlelight */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-20 overflow-hidden rounded-3xl border border-champagne/30 px-6 py-10 sm:mt-24 sm:px-10 sm:py-12"
          style={{
            background:
              'radial-gradient(ellipse 95% 88% at 50% 100%, rgba(232,169,112,0.3) 0%, rgba(59,40,32,0.75) 50%, rgba(24,20,30,0.94) 100%)',
          }}
        >
          <div
            className={`grid items-center gap-8 ${
              bridge.photo ? 'md:grid-cols-12' : 'text-center'
            }`}
          >
            {bridge.photo && (
              <div className="md:col-span-5">
                <motion.div
                  initial={{ filter: 'saturate(0.76) contrast(1.04)' }}
                  whileInView={{ filter: 'saturate(1.04) contrast(1.02)' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden rounded-2xl border border-champagne/30 bg-[#1B1722] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.65)]"
                >
                  <SafeImage
                    photo={bridge.photo}
                    tone="storm"
                    imgClassName="transition-all duration-1000 hover:saturate-[1.08]"
                  />
                </motion.div>
              </div>
            )}

            <div className={bridge.photo ? 'text-center md:col-span-7 md:text-left' : ''}>
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-champagne/35 bg-champagne/12 text-champagne-bright ${
                  bridge.photo ? 'mx-auto md:mx-0' : 'mx-auto'
                }`}
              >
                <SunMedium className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mb-2 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
                {bridge.eyebrow}
              </p>
              <h3
                className="font-display font-medium text-ivory"
                style={{
                  fontSize: 'clamp(1.5rem, 4.2vw, 2.2rem)',
                  lineHeight: 1.3,
                }}
              >
                {bridge.title}
              </h3>
              <p className="mt-4 font-letter text-base leading-relaxed text-ivory/90">
                {bridge.body}
              </p>
              <p className="mt-5 font-script text-2xl text-champagne-bright">
                {bridge.signatureNote}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
