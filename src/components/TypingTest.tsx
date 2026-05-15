//this is where the magic happens. or yeh not really magic, just a typing test...
import { useEffect, useMemo, useRef, useState } from 'react'
import { FUNNY_SENTENCES } from '../data/sentences'

type TestState = 'idle' | 'running' | 'finished'

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

function pickSentence(exclude?: string) {
  if (FUNNY_SENTENCES.length === 0) return 'Add sentences in src/data/sentences.ts'
  if (FUNNY_SENTENCES.length === 1) return FUNNY_SENTENCES[0]

  let next = FUNNY_SENTENCES[Math.floor(Math.random() * FUNNY_SENTENCES.length)]
  for (let i = 0; i < 8 && next === exclude; i++) {
    next = FUNNY_SENTENCES[Math.floor(Math.random() * FUNNY_SENTENCES.length)]
  }
  return next
}

function computeStats(prompt: string, typed: string, elapsedSec: number) {
  const typedLen = typed.length
  let correct = 0
  let errors = 0

  for (let i = 0; i < typedLen; i++) {
    const expected = prompt[i]
    const actual = typed[i]
    if (expected === undefined) {
      errors += 1
      continue
    }
    if (actual === expected) correct += 1
    else errors += 1
  }

  const accuracy = typedLen === 0 ? 100 : (correct / typedLen) * 100
  const minutes = Math.max(elapsedSec, 0.001) / 60
  const wpm = (correct / 5) / minutes
  return {
    correct,
    errors,
    accuracy,
    wpm,
  }
}

export function TypingTest() {
  const [durationSec, setDurationSec] = useState(60)
  const [prompt, setPrompt] = useState(() => pickSentence())
  const [typed, setTyped] = useState('')
  const [state, setState] = useState<TestState>('idle')
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [finishedAtMs, setFinishedAtMs] = useState<number | null>(null)

  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const elapsedSec = useMemo(() => {
    if (!startedAtMs) return 0
    const end = finishedAtMs ?? nowMs
    return Math.max(0, (end - startedAtMs) / 1000)
  }, [finishedAtMs, nowMs, startedAtMs])

  const timeLeftSec = useMemo(() => {
    if (state === 'idle') return durationSec
    if (state === 'finished') return 0
    return Math.max(0, Math.ceil(durationSec - elapsedSec))
  }, [durationSec, elapsedSec, state])

  const progress = useMemo(() => {
    const done = prompt.length === 0 ? 0 : typed.length / prompt.length
    return clamp01(done)
  }, [prompt.length, typed.length])

  const stats = useMemo(
    () => computeStats(prompt, typed, elapsedSec),
    [elapsedSec, prompt, typed],
  )

  const focusInput = () => inputRef.current?.focus()

  const reset = (nextPrompt: string) => {
    setPrompt(nextPrompt)
    setTyped('')
    setState('idle')
    setStartedAtMs(null)
    setFinishedAtMs(null)
    setNowMs(Date.now())
    queueMicrotask(() => focusInput())
  }

  const restart = () => reset(prompt)
  const nextSentence = () => reset(pickSentence(prompt))

  useEffect(() => {
    if (state !== 'running') return
    const t = window.setInterval(() => setNowMs(Date.now()), 100)
    return () => window.clearInterval(t)
  }, [state])

  useEffect(() => {
    if (state !== 'running') return
    if (elapsedSec >= durationSec) {
      setState('finished')
      setFinishedAtMs(Date.now())
    }
  }, [durationSec, elapsedSec, state])

  useEffect(() => {
    if (state !== 'running') return
    if (typed.length >= prompt.length && prompt.length > 0) {
      setState('finished')
      setFinishedAtMs(Date.now())
    }
  }, [prompt.length, state, typed.length])

  const onChange = (value: string) => {
    if (state === 'finished') return
    if (state === 'idle' && value.length > 0) {
      setState('running')
      const start = Date.now()
      setStartedAtMs(start)
      setFinishedAtMs(null)
      setNowMs(start)
    }
    setTyped(value)
  }

  const wpmRounded = Math.max(0, Math.round(stats.wpm))
  const accuracyRounded = Math.max(0, Math.min(100, Math.round(stats.accuracy)))

  return (
    <div className="test">
      <div className="testTop">
        <div className="segmented" role="group" aria-label="Timer">
          {[10, 15,30, 60, 120].map((s) => (
            <button
              key={s}
              type="button"
              className={s === durationSec ? 'seg active' : 'seg'}
              onClick={() => {
                setDurationSec(s)
                reset(prompt)
              }}
            >
              {s}s
            </button>
          ))}
        </div>

        <div className="stats" aria-label="Live stats">
          <div className="stat">
            <div className="statK">Time</div>
            <div className="statV">{timeLeftSec}s</div>
          </div>
          <div className="stat">
            <div className="statK">WPM</div>
            <div className="statV">{wpmRounded}</div>
          </div>
          <div className="stat">
            <div className="statK">Accuracy</div>
            <div className="statV">{accuracyRounded}%</div>
          </div>
          <div className="stat">
            <div className="statK">Errors</div>
            <div className="statV">{stats.errors}</div>
          </div>
        </div>
      </div>

      <div className="testBox" onPointerDown={focusInput}>
        <div className="prompt" aria-label="Prompt text" aria-live="polite">
          {prompt.split('').map((ch, i) => {
            const typedCh = typed[i]
            const isCaret = i === typed.length && state !== 'finished'
            const isCorrect = typedCh !== undefined && typedCh === ch
            const isWrong = typedCh !== undefined && typedCh !== ch

            return (
              <span key={i} className="chWrap">
                {isCaret ? <span className="caret" aria-hidden="true" /> : null}
                <span
                  className={
                    isCorrect ? 'ch ok' : isWrong ? 'ch bad' : 'ch pending'
                  }
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              </span>
            )
          })}
          {typed.length >= prompt.length && state !== 'finished' ? (
            <span className="caret endCaret" aria-hidden="true" />
          ) : null}
        </div>

        <textarea
          ref={inputRef}
          className="hiddenInput"
          value={typed}
          onChange={(e) => onChange(e.target.value)}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Typing input"
        />
      </div>

      <div className="testBottom">
        <div className="progress" aria-label="Sentence progress">
          <div className="progressBar" style={{ width: `${progress * 100}%` }} />
        </div>

        <div className="actions">
          <button className="btn btnGhost" type="button" onClick={restart}>
            Restart
          </button>
          <button className="btn btnGhost" type="button" onClick={nextSentence}>
            New sentence
          </button>
        </div>
      </div>

      {state === 'finished' ? (
        <div className="result" role="status" aria-label="Result summary">
          <div className="resultTitle">Done.</div>
          <div className="resultGrid">
            <div className="resultItem">
              <div className="statK">WPM</div>
              <div className="statV">{wpmRounded}</div>
            </div>
            <div className="resultItem">
              <div className="statK">Accuracy</div>
              <div className="statV">{accuracyRounded}%</div>
            </div>
            <div className="resultItem">
              <div className="statK">Errors</div>
              <div className="statV">{stats.errors}</div>
            </div>
            <div className="resultItem">
              <div className="statK">Time</div>
              <div className="statV">
                {Math.min(durationSec, Math.round(elapsedSec))}s
              </div>
            </div>
          </div>
          <div className="resultActions">
            <button className="btn btnPrimary" type="button" onClick={nextSentence}>
              Try another
            </button>
            <button className="btn btnGhost" type="button" onClick={restart}>
              Same sentence
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
