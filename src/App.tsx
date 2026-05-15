//this is kinda the main file, it contains the html of the home page.
import './App.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TypingTest } from './components/TypingTest'
import { Reveal } from './components/Reveal'

function App() {
  const heroRef = useRef<HTMLElement | null>(null)
  const [heroProgress, setHeroProgress] = useState(0)

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReduced) return

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = heroRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const total = Math.max(1, rect.height * 0.95)
        const scrolled = Math.min(Math.max(-rect.top, 0), total)
        setHeroProgress(scrolled / total)
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const heroStyle = useMemo(
    () => ({ ['--heroP' as never]: heroProgress }),
    [heroProgress],
  )

  const scrollToTest = () => {
    document.getElementById('test')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="app" style={heroStyle}>
      <a className="skipLink" href="#test">
        Skip to typing test
      </a>

      <header className="header">
        <div className="wrap headerInner">
          <a className="brand" href="#top" aria-label="TypeSpeedTest home">
            TypeSpeedTest
          </a>
          <nav className="nav" aria-label="Primary">
            <a href="#how">How it works</a>
            <button className="btn btnPrimary" type="button" onClick={scrollToTest}>
              Start
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section id="top" ref={heroRef} className="hero">
          <div className="wrap heroGrid">
            <div className="heroText">
              <Reveal>
                <h1>Type fast. Laugh faster.</h1>
              </Reveal>
              <Reveal delayMs={80}>
                <p className="lead">
                  A fun and simple typing test for training your speed, or proving to your friends that you have the fastest fingers!
                </p>
              </Reveal>
              <Reveal delayMs={140}>
                <div className="heroActions">
                  <button
                    className="btn btnPrimary"
                    type="button"
                    onClick={scrollToTest}
                  >
                    Start the test
                  </button>
                  <a className="btn btnGhost" href="#how">
                    See how it works
                  </a>
                </div>
              </Reveal>
            </div>

            <div className="heroPanel" aria-hidden="true">
              <div className="panelCard">
                <div className="panelRow">
                  <span className="k">WPM</span>
                  <span className="v">—</span>
                </div>
                <div className="panelRow">
                  <span className="k">Accuracy</span>
                  <span className="v">—</span>
                </div>
                <div className="panelRow">
                  <span className="k">Time</span>
                  <span className="v">60s</span>
                </div>
                <div className="panelHint">Gear up! Scroll to start your typing test.</div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">How it works</h2>
            </Reveal>
            <Reveal delayMs={80}>
              <p className="sublead">
                Pick a timer, type the sentence, and get instant feedback on
                speed and accuracy.
              </p>
            </Reveal>

            <div className="cards">
              <Reveal>
                <div className="card">
                  <div className="cardTitle">One sentence</div>
                  <p className="muted">
                    Funny prompts that are short enough to stay readable on
                    small screens.
                  </p>
                </div>
              </Reveal>
              <Reveal delayMs={60}>
                <div className="card">
                  <div className="cardTitle">Live stats</div>
                  <p className="muted">
                    WPM and accuracy update while you type, not after you're
                    done.
                  </p>
                </div>
              </Reveal>
              <Reveal delayMs={120}>
                <div className="card">
                  <div className="cardTitle">Simple reset</div>
                  <p className="muted">
                    Restart instantly, or jump to a new sentence whenever you
                    want.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="test" className="section sectionAlt">
          <div className="wrap">
            <Reveal>
              <h2 className="h2">Typing test</h2>
            </Reveal>
            <Reveal delayMs={80}>
              <p className="sublead">
                Click the box and start typing. The timer begins on your first
                key.
              </p>
            </Reveal>
            <Reveal delayMs={120}>
              <TypingTest />
            </Reveal>
          </div>
        </section>

        <footer className="footer">
          <div className="wrap footerInner">
            <div className="muted">
              Built by super_man2775 in Belgium.
            </div>
            <div className="muted">
              Jokes by <a href="https://icanhazdadjoke.com/">icanhazdadjoke.com</a>.
            </div>
            <a className="muted" href="#top">
              Back to top
            </a>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
