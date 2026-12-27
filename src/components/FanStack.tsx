import IconArrowLeftLine from '@karrotmarket/react-monochrome-icon/IconArrowLeftLine'
import IconArrowRightLine from '@karrotmarket/react-monochrome-icon/IconArrowRightLine'
import { Icon, Text } from '@seed-design/react'
import { useEffect, useRef, useState } from 'react'
import { ActionButton } from 'seed-design/ui/action-button'
import { projects } from '../data/projects'
import { useInView, useReducedMotion } from '../motion/useReducedMotion'

const fanSlugs = ['waterline', 'webtoon-seasons', 'joseon-cqb', 'netplay', 'beomdew', 'nest']
const cards = fanSlugs.map((slug) => projects.find((project) => project.slug === slug)).filter((project) => project?.image) as typeof projects

/** Signed seat around the front card: 0, +1, -1, +2, -2 … */
const seat = (slot: number) => (slot === 0 ? 0 : slot % 2 === 1 ? (slot + 1) / 2 : -slot / 2)

/**
 * Hero cards. They rest as a stack, fan out when the pointer comes near,
 * and slowly deal the next card forward while nobody is touching them.
 */
export function FanStack({ onOpenDeck }: { onOpenDeck: (slug: string) => void }) {
  const [front, setFront] = useState(0)
  const [fanned, setFanned] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [jolt, setJolt] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef)
  const reduced = useReducedMotion()
  const n = cards.length
  const current = cards[front]

  useEffect(() => {
    if (reduced || fanned || !inView) return
    const timer = window.setInterval(() => setFront((value) => (value + 1) % n), 3600)
    return () => window.clearInterval(timer)
  }, [reduced, fanned, inView, n])

  const step = (delta: number) => {
    setFront((value) => (value + delta + n) % n)
    setJolt((value) => value + 1)
  }

  return (
    <div className="fan" ref={rootRef}>
      <div
        className="fan__cards"
        data-fanned={fanned || undefined}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setFanned(true)}
        onPointerLeave={() => {
          setFanned(false)
          setHovered(null)
        }}
        onFocus={() => setFanned(true)}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setFanned(false)}
      >
        {cards.map((project, index) => {
          const slot = (index - front + n) % n
          const s = seat(slot)
          const lift = hovered === index && fanned
          const style = {
            '--slot': slot,
            '--seat': s,
            '--abs': Math.abs(s),
            zIndex: lift ? 20 : 10 - slot,
          } as React.CSSProperties
          return (
            <button
              key={project.slug}
              type="button"
              className="fan__card"
              style={style}
              data-front={slot === 0 || undefined}
              data-lift={lift || undefined}
              data-jolt={slot === 0 ? jolt % 2 : undefined}
              aria-label={slot === 0 ? `${project.name} 발표 자료 열기` : `${project.name} 앞으로 가져오기`}
              onPointerEnter={() => setHovered(index)}
              onClick={() => {
                if (slot === 0) onOpenDeck(project.slug)
                else {
                  setFront(index)
                  setJolt((value) => value + 1)
                }
              }}
            >
              <img src={project.image} alt="" loading={slot < 2 ? 'eager' : 'lazy'} />
              <span className="fan__label" aria-hidden="true">
                {project.name}
              </span>
            </button>
          )
        })}
      </div>

      <div className="fan__caption" aria-live="polite">
        <div className="fan__text" key={current.slug}>
          <Text as="p" textStyle="t5Bold">
            {current.name}
          </Text>
          <Text as="p" textStyle="t3Regular" color="fg.neutralMuted" maxLines={2}>
            {current.tagline}
          </Text>
        </div>
        <div className="fan__controls">
          <ActionButton variant="neutralWeak" size="small" layout="iconOnly" aria-label="이전 작업" onClick={() => step(-1)}>
            <Icon svg={<IconArrowLeftLine />} />
          </ActionButton>
          <span className="fan__dots" aria-hidden="true">
            {cards.map((project, index) => (
              <span key={project.slug} data-active={index === front || undefined} />
            ))}
          </span>
          <ActionButton variant="neutralWeak" size="small" layout="iconOnly" aria-label="다음 작업" onClick={() => step(1)}>
            <Icon svg={<IconArrowRightLine />} />
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
