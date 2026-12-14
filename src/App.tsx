import { lazy, Suspense, useCallback, useState } from 'react'
import { ScrollTrigger } from './animations/gsap'
import { scrollState } from './animations/scrollState'
import { Footer } from './components/layout/Footer'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { Navbar } from './components/navigation/Navbar'
import { hasWebGL } from './hooks/useWebGL'
import { I18nProvider } from './i18n/I18nProvider'
import { About } from './sections/About/About'
import { BankingEcosystem } from './sections/BankingEcosystem/BankingEcosystem'
import { Closing } from './sections/Closing/Closing'
import { ControlCenter } from './sections/ControlCenter/ControlCenter'
import { Hero } from './sections/Hero/Hero'
import { Intelligence } from './sections/Intelligence/Intelligence'
import { Intro } from './sections/Introduction/Intro'
import { ProductExperience } from './sections/ProductExperience/ProductExperience'
import { Solutions } from './sections/Solutions/Solutions'

// three.js + R3F live in lazily-loaded chunks so text content paints first.
const SceneCanvas = lazy(() => import('./components/three/SceneCanvas'))

export default function App() {
  const [introDone, setIntroDone] = useState(false)
  const onIntroDone = useCallback(() => {
    scrollState.introDone = true
    setIntroDone(true)
    ScrollTrigger.refresh()
  }, [])

  return (
    <I18nProvider>
      <SmoothScroll>
        <Intro onDone={onIntroDone} />
        {hasWebGL() && (
          <Suspense fallback={null}>
            <SceneCanvas />
          </Suspense>
        )}
        <Navbar />
        <main id="main" className="relative z-[1]">
          <Hero ready={introDone} />
          <ProductExperience />
          <BankingEcosystem />
          <ControlCenter />
          <Intelligence />
          <Solutions />
          <About />
          <Closing />
        </main>
        <div className="relative z-[1]">
          <Footer />
        </div>
      </SmoothScroll>
    </I18nProvider>
  )
}
