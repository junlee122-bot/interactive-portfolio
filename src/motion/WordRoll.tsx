import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'

/**
 * Cycles through words. Letters of the new word roll up one after another,
 * and the box springs to the new word's width.
 */
export function WordRoll({ words, interval = 2400, className }: { words: string[]; interval?: number; className?: string }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [width, setWidth] = useState<number | undefined>(undefined)
  const measureRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (reduced || words.length < 2) return
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % words.length), interval)
    return () => window.clearInterval(timer)
  }, [reduced, words.length, interval])

  const word = words[index]

  useLayoutEffect(() => {
    const measure = measureRef.current
    if (!measure) return
    const update = () => setWidth(measure.getBoundingClientRect().width)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [word])

  return (
    <span className={`word-roll ${className ?? ''}`} style={{ width }}>
      <span className="word-roll__measure" ref={measureRef} aria-hidden="true">
        {word}
      </span>
      <span className="sr-only">{words[0]}</span>
      <span key={word} className="word-roll__word" aria-hidden="true">
        {Array.from(word).map((char, i) => (
          <span key={i} className="word-roll__char" style={{ '--i': i } as React.CSSProperties}>
            {char === ' ' ? '\u00a0' : char}
          </span>
        ))}
      </span>
    </span>
  )
}
