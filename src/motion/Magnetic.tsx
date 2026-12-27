import { useRef, type ReactNode } from 'react'
import { useReducedMotion } from './useReducedMotion'

/** Pulls its child a little toward the pointer, then lets it spring back. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  const move = (event: React.PointerEvent) => {
    if (reduced || event.pointerType !== 'mouse') return
    const node = ref.current
    if (!node) return
    const box = node.getBoundingClientRect()
    const x = (event.clientX - (box.left + box.width / 2)) * strength
    const y = (event.clientY - (box.top + box.height / 2)) * strength
    node.style.transform = `translate(${x}px, ${y}px)`
  }

  const leave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <span className="magnetic" ref={ref} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  )
}
