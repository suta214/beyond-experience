import { Info, X } from 'lucide-react'
import { lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '../../animations/gsap'
import { scrollToTarget } from '../../animations/lenis'
import { scrollState } from '../../animations/scrollState'
import { trackVisibility } from '../../animations/triggers'
import { SceneSlot } from '../../components/three/SceneSlot'
import { RevealText } from '../../components/ui/RevealText'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { useReveal } from '../../hooks/useReveal'
import { useI18n } from '../../i18n/context'
import { hotspotEls, hotspotState } from '../../scenes/ATMScene/hotspots'
import { HOTSPOT_PARTS, type PartKey } from '../../scenes/ATMScene/partKeys'
import { CHAPTER_STOPS } from '../../scenes/ATMScene/storyConfig'

const ATMStoryScene = lazy(() => import('../../scenes/ATMScene/ATMStoryScene'))

const chapterAt = (p: number) => {
  for (let i = CHAPTER_STOPS.length - 2; i >= 0; i--) if (p >= CHAPTER_STOPS[i] - 0.001) return i
  return 0
}

export function ProductExperience() {
  const { t } = useI18n()
  const mobile = useIsMobile()
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const [chapter, setChapter] = useState(0)
  const [part, setPart] = useState<PartKey | null>(null)
  const fill = useRef<HTMLDivElement>(null)
  useReveal(root)

  useLayoutEffect(() => {
    let last = -1
    st.current = ScrollTrigger.create({
      trigger: pin.current!,
      pin: true,
      start: 'top top',
      end: mobile ? '+=450%' : '+=560%',
      anticipatePin: 1,
      onUpdate: (self) => {
        scrollState.progress.story = self.progress
        if (fill.current) fill.current.style.transform = `scaleY(${self.progress})`
        const c = chapterAt(self.progress)
        if (c !== last) {
          last = c
          setChapter(c)
        }
      },
    })
    // created after the pin so it measures the section including the pin spacer
    const vis = trackVisibility(root.current!, 'story')
    return () => {
      st.current?.kill()
      vis.kill()
    }
  }, [mobile])

  // leaving the exploded window closes the part card
  useEffect(() => {
    if (chapter !== 4) setPart(null)
  }, [chapter])

  const goChapter = (i: number) => {
    const s = st.current
    if (!s) return
    const mid = (CHAPTER_STOPS[i] + CHAPTER_STOPS[i + 1]) / 2
    const target = i === 4 ? CHAPTER_STOPS[i] + 0.1 : mid
    scrollToTarget(s.start + (s.end - s.start) * target)
  }

  const ch = t.story.chapters[chapter]
  const total = t.story.chapters.length

  return (
    <section ref={root} id="technology" aria-labelledby="story-title" className="relative">
      <div ref={pin} className="relative h-[100svh] overflow-hidden">
        {/* 3D viewport + projected hotspots share the same box */}
        <div className="absolute inset-0">
          <SceneSlot>
            <ATMStoryScene />
          </SceneSlot>
          <div className="pointer-events-none absolute inset-0" aria-label={t.story.hotspotHint}>
            {HOTSPOT_PARTS.map((key) => (
              <button
                key={key}
                type="button"
                ref={(el) => {
                  if (el) hotspotEls.set(key, el)
                  else hotspotEls.delete(key)
                }}
                tabIndex={-1}
                style={{ opacity: 0 }}
                onMouseEnter={() => (hotspotState.active = key)}
                onMouseLeave={() => (hotspotState.active = part)}
                onFocus={() => (hotspotState.active = key)}
                onClick={() => {
                  setPart(key)
                  hotspotState.active = key
                }}
                aria-label={t.story.parts[key].name}
                className="group absolute top-0 left-0 flex items-center gap-2 will-change-transform cursor-pointer"
              >
                <span className={`relative grid size-6 place-items-center rounded-full ring-2 transition ${part === key ? 'bg-copper ring-copper/40' : 'bg-white ring-copper/70'}`}>
                  <span className="size-2 rounded-full bg-copper group-hover:bg-navy" />
                  <span className="absolute inset-0 animate-ping rounded-full ring-1 ring-copper/60 motion-reduce:hidden" />
                </span>
                <span className="hidden rounded-full bg-white/90 px-2.5 py-1 font-display text-xs font-medium whitespace-nowrap text-navy shadow-[var(--shadow-soft)] group-hover:inline group-focus-visible:inline sm:inline">
                  {t.story.parts[key].name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* soft scrim keeps the copy legible when the camera moves close */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[48%] bg-gradient-to-r from-ivory via-ivory/80 to-transparent lg:block" />

        <div className="container-x pointer-events-none relative flex h-full flex-col justify-between pt-24 pb-8 lg:justify-center lg:pt-16">
          <div className="pointer-events-auto max-w-md">
            <p className="eyebrow mb-4" data-fade>{t.story.eyebrow}</p>
            <RevealText as="h2" id="story-title" text={t.story.title} className="display-lg text-navy" data-reveal />
            <p className="lead mt-4 hidden max-w-sm text-[0.98rem] lg:block" data-fade>{t.story.intro}</p>
          </div>

          <div className="pointer-events-auto mt-auto max-w-md lg:mt-10">
            <div className="glass-panel rounded-3xl p-6 lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0 lg:backdrop-blur-none lg:[border:none]">
              <p className="mb-3 font-display text-xs font-semibold tracking-[0.18em] text-copper-ink uppercase tabular" aria-live="polite">
                {t.story.chapterLabel} {String(chapter + 1).padStart(2, '0')} {t.story.of} {String(total).padStart(2, '0')}
              </p>
              <div key={`${chapter}-${ch.key}`} className="animate-chapter-in">
                <h3 className="font-display text-2xl font-medium text-navy lg:text-3xl">{ch.title}</h3>
                <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{ch.body}</p>
                {chapter === 4 && (
                  <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-copper-ink">
                    <Info className="size-3.5" aria-hidden /> {t.story.hotspotHint}
                  </p>
                )}
              </div>
            </div>

            {/* chapter rail */}
            <nav aria-label={t.story.eyebrow} className="mt-6 hidden items-stretch gap-4 lg:flex">
              <div className="relative w-px bg-line">
                <div ref={fill} className="absolute inset-0 origin-top bg-copper" style={{ transform: 'scaleY(0)' }} />
              </div>
              <ol className="flex flex-col gap-1.5">
                {t.story.chapters.map((c, i) => (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={() => goChapter(i)}
                      aria-current={i === chapter ? 'step' : undefined}
                      className={`flex items-center gap-3 font-display text-sm transition-colors cursor-pointer ${i === chapter ? 'text-navy' : 'text-navy/40 hover:text-navy/70'}`}
                    >
                      <span className="tabular text-xs">{String(i + 1).padStart(2, '0')}</span>
                      {c.title}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>

        {part && (
          <div role="dialog" aria-modal="false" aria-labelledby="part-title" data-lenis-prevent className="glass-panel bg-white/95 absolute top-24 right-4 z-10 max-h-[calc(100svh-8rem)] w-[min(25rem,calc(100%-2rem))] overflow-y-auto rounded-3xl p-6 sm:right-8 lg:top-auto lg:bottom-10">
            <div className="flex items-start justify-between gap-4">
              <h3 id="part-title" className="font-display text-xl font-medium text-navy">{t.story.parts[part].name}</h3>
              <button type="button" onClick={() => setPart(null)} aria-label={t.story.close} className="grid size-8 place-items-center rounded-full bg-navy/5 text-navy hover:bg-navy/10 cursor-pointer">
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.story.parts[part].body}</p>
            <p className="mt-5 text-[0.68rem] font-semibold tracking-[0.14em] text-copper-ink uppercase">{t.story.specsTitle}</p>
            <dl className="mt-2 divide-y divide-line/80 text-sm">
              {t.story.parts[part].specs.map((s) => (
                <div key={s.k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
                  <dt className="text-xs text-ink-soft">{s.k}</dt>
                  <dd className="text-navy">{s.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 rounded-2xl bg-navy/[0.04] p-3">
              <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-ink-soft uppercase">{t.story.watchTitle}</p>
              <p className="mt-1 text-sm text-navy">{t.story.parts[part].watch}</p>
            </div>
            <p className="mt-3 text-[0.68rem] leading-snug text-ink-soft/80">{t.story.specsNote}</p>
          </div>
        )}

        <p className="pointer-events-none absolute right-4 bottom-3 max-w-xs text-right text-[0.68rem] leading-snug text-ink-soft/80 sm:right-8">
          {t.story.disclaimer}
        </p>
      </div>
    </section>
  )
}

export default ProductExperience
