import { useRef } from 'react'
import { useInView, useReducedMotion } from './useReducedMotion'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

/**
 * Rolls each digit column from 0 to its value once the number scrolls into view.
 * Columns settle right to left, like a carry rippling through.
 */
export function Odometer({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, '0px 0px -15% 0px')
  const reduced = useReducedMotion()
  const chars = Array.from(value)
  const digitCount = chars.filter((char) => /\d/.test(char)).length
  let digitIndex = 0

  return (
    <span ref={ref} className={`odometer ${className ?? ''}`} aria-label={value} role="text">
      {chars.map((char, i) => {
        if (!/\d/.test(char)) {
          return (
            <span key={i} className="odometer__static" aria-hidden="true">
              {char}
            </span>
          )
        }
        const order = digitCount - 1 - digitIndex++
        const target = seen || reduced ? Number(char) : 0
        return (
          <span key={i} className="odometer__column" aria-hidden="true">
            <span
              className="odometer__strip"
              style={
                {
                  transform: `translateY(${-target * 10}%)`,
                  transitionDelay: `${order * 70}ms`,
                } as React.CSSProperties
              }
            >
              {DIGITS.map((digit) => (
                <span key={digit}>{digit}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
