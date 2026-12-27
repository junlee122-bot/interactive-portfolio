import { useLayoutEffect, useRef, useState } from 'react'

export interface TabPillOption<T extends string> {
  value: T
  label: string
  count?: number
}

/**
 * A row of choices with a pill that slides to the selected one.
 * The edge that leads moves on a quick spring and the trailing edge follows on a softer one,
 * so the pill stretches in the direction of travel and then settles.
 */
export function TabPill<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: TabPillOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const prevLeft = useRef<number | null>(null)
  const [pill, setPill] = useState<{ left: number; right: number; dir: 1 | -1 } | null>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const active = list.querySelector<HTMLElement>('[aria-checked="true"]')
      if (!active) return
      const left = active.offsetLeft
      const right = list.clientWidth - (active.offsetLeft + active.offsetWidth)
      const dir: 1 | -1 = prevLeft.current === null || left >= prevLeft.current ? 1 : -1
      prevLeft.current = left
      setPill({ left, right, dir })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [value])

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = options.findIndex((option) => option.value === value)
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % options.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    else return
    event.preventDefault()
    onChange(options[next].value)
    listRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }

  return (
    <div className="tab-pill" role="radiogroup" aria-label={label} ref={listRef} onKeyDown={onKeyDown}>
      {pill && (
        <span
          className="tab-pill__indicator"
          data-dir={pill.dir}
          style={{ left: pill.left, right: pill.right }}
          aria-hidden="true"
        />
      )}
      {options.map((option) => {
        const checked = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="tab-pill__item"
            onClick={() => onChange(option.value)}
          >
            {option.label}
            {option.count !== undefined && <span className="tab-pill__count">{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
