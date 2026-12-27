import IconArrowLeftLine from '@karrotmarket/react-monochrome-icon/IconArrowLeftLine'
import IconArrowRightLine from '@karrotmarket/react-monochrome-icon/IconArrowRightLine'
import { Badge, PrefixIcon, SuffixIcon, Text } from '@seed-design/react'
import { useRef, useState } from 'react'
import { ActionButton } from 'seed-design/ui/action-button'
import { categoryLabels, type Project } from '../data/projects'
import { useReducedMotion } from '../motion/useReducedMotion'
import { ProjectLinks } from './ProjectLinks'

const THROW_DISTANCE = 110
const THROW_SPEED = 0.7 // px per ms

/**
 * Featured work as a pile of cards. Drag the top card sideways (or use the buttons)
 * to send it to the back; the card tilts with the drag and flies off past a threshold.
 */
export function SwipeDeck({
  items,
  onOpenDeck,
  onOpenSummary,
}: {
  items: Project[]
  onOpenDeck: (slug: string) => void
  onOpenSummary: (slug: string) => void
}) {
  const [order, setOrder] = useState(() => items.map((_, index) => index))
  const [flying, setFlying] = useState<1 | -1 | 0>(0)
  const topRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; t: number; lastX: number; lastT: number; moved: boolean } | null>(null)
  const reduced = useReducedMotion()
  const top = items[order[0]]

  const sendBack = (dir: 1 | -1) => {
    if (flying) return
    if (reduced) {
      setOrder((value) => [...value.slice(1), value[0]])
      return
    }
    setFlying(dir)
    window.setTimeout(() => {
      setOrder((value) => [...value.slice(1), value[0]])
      setFlying(0)
      if (topRef.current) topRef.current.style.transform = ''
    }, 360)
  }

  const bringBack = () => setOrder((value) => [value[value.length - 1], ...value.slice(0, -1)])

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (flying) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const now = performance.now()
    drag.current = { x: event.clientX, y: event.clientY, t: now, lastX: event.clientX, lastT: now, moved: false }
    event.currentTarget.dataset.dragging = 'true'
  }

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    if (!state) return
    const dx = event.clientX - state.x
    const dy = event.clientY - state.y
    if (Math.abs(dx) > 4) state.moved = true
    state.lastX = event.clientX
    state.lastT = performance.now()
    event.currentTarget.style.transform = `translate(${dx}px, ${dy * 0.25}px) rotate(${dx * 0.065}deg)`
  }

  const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    drag.current = null
    const card = event.currentTarget
    delete card.dataset.dragging
    if (!state) return
    const dx = event.clientX - state.x
    const dt = Math.max(1, performance.now() - state.t)
    const speed = Math.abs(dx) / dt
    if (Math.abs(dx) > THROW_DISTANCE || (state.moved && speed > THROW_SPEED)) {
      sendBack(dx > 0 ? 1 : -1)
    } else {
      card.style.transform = ''
      if (!state.moved) onOpenDeck(items[order[0]].slug)
    }
  }

  return (
    <div className="swipe">
      <div className="swipe__pile" aria-roledescription="카드 더미">
        {order.map((itemIndex, depth) => {
          const project = items[itemIndex]
          const isTop = depth === 0
          return (
            <button
              key={project.slug}
              ref={isTop ? topRef : undefined}
              type="button"
              className="swipe__card"
              data-category={project.category}
              data-fly={isTop && flying ? flying : undefined}
              style={{ '--depth': Math.min(depth, 4), zIndex: items.length - depth } as React.CSSProperties}
              tabIndex={isTop ? 0 : -1}
              aria-hidden={!isTop}
              aria-label={isTop ? `${project.name} 발표 자료 열기. 옆으로 밀면 다음 작업` : undefined}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
              onPointerCancel={isTop ? onPointerUp : undefined}
              onClick={(event) => {
                // Keyboard activation only; pointer taps are handled in onPointerUp.
                if (isTop && event.detail === 0) onOpenDeck(project.slug)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') sendBack(-1)
                if (event.key === 'ArrowLeft') bringBack()
              }}
            >
              {project.image ? (
                <img src={project.image} alt="" draggable={false} loading={depth < 2 ? 'eager' : 'lazy'} />
              ) : (
                <span className="swipe__cover">{project.name}</span>
              )}
              <span className="swipe__tag">
                {String(itemIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
            </button>
          )
        })}
      </div>

      <div className="swipe__panel" aria-live="polite">
        <div className="swipe__panel-body" key={top.slug}>
          <div className="featured-card__meta">
            <Badge tone="brand" variant="weak">
              {categoryLabels[top.category]}
            </Badge>
            {top.badges.map((badge) => (
              <Badge key={badge} tone="neutral" variant="outline">
                {badge}
              </Badge>
            ))}
          </div>
          <h3 className="featured-card__name">{top.name}</h3>
          <Text as="p" textStyle="t5Regular" color="fg.neutralMuted">
            {top.tagline}
          </Text>
          <p className="project-role">
            <span>역할</span>
            {top.role}
          </p>
          {top.numbers && (
            <dl className="number-row">
              {top.numbers.map((number) => (
                <div key={number.label}>
                  <dt>{number.label}</dt>
                  <dd>{number.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="featured-card__footer">
            {top.deck && (
              <ActionButton variant="brandSolid" size="medium" onClick={() => onOpenDeck(top.slug)}>
                발표 자료 보기
              </ActionButton>
            )}
            <ActionButton variant="neutralWeak" size="medium" onClick={() => onOpenSummary(top.slug)}>
              요약
            </ActionButton>
            <ProjectLinks project={top} size="small" />
          </div>
        </div>

        <div className="swipe__controls">
          <ActionButton variant="neutralWeak" size="small" onClick={bringBack} aria-label="이전 작업">
            <PrefixIcon svg={<IconArrowLeftLine />} />
            이전
          </ActionButton>
          <span className="swipe__progress" aria-hidden="true">
            <span style={{ width: `${((order[0] + 1) / items.length) * 100}%` }} />
          </span>
          <ActionButton variant="neutralWeak" size="small" onClick={() => sendBack(-1)} aria-label="다음 작업">
            다음
            <SuffixIcon svg={<IconArrowRightLine />} />
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
