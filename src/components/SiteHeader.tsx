import IconMoonLine from '@karrotmarket/react-monochrome-icon/IconMoonLine'
import IconSunLine from '@karrotmarket/react-monochrome-icon/IconSunLine'
import { Icon } from '@seed-design/react'
import { SegmentedControl, SegmentedControlItem } from 'seed-design/ui/segmented-control'
import { useLayoutEffect, useRef, useState } from 'react'
import { navigation, profile } from '../data/profile'
import { useActiveSection } from '../hooks/useActiveSection'
import { useColorMode, type ColorMode } from '../hooks/useColorMode'
import { RollText } from '../motion/RollText'

const sectionIds = navigation.map((item) => item.id)

export function SiteHeader() {
  const active = useActiveSection(sectionIds)
  const { mode, setMode } = useColorMode()
  const navRef = useRef<HTMLElement>(null)
  const prevLeft = useRef<number | null>(null)
  const [pill, setPill] = useState<{ left: number; right: number; dir: 1 | -1 } | null>(null)

  // Slide the highlight under the section that is on screen.
  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const measure = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="true"]')
      if (!link) {
        setPill(null)
        prevLeft.current = null
        return
      }
      const left = link.offsetLeft
      const right = nav.clientWidth - (link.offsetLeft + link.offsetWidth)
      const dir: 1 | -1 = prevLeft.current === null || left >= prevLeft.current ? 1 : -1
      prevLeft.current = left
      setPill({ left, right, dir })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [active])

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand-mark" href="#top" aria-label={`${profile.name} 포트폴리오 맨 위로`}>
          <span className="brand-mark__dot" aria-hidden="true" />
          <span>{profile.name}</span>
        </a>

        <nav className="site-nav" aria-label="주요 섹션" ref={navRef}>
          {pill && (
            <span
              className="tab-pill__indicator site-nav__indicator"
              data-dir={pill.dir}
              style={{ left: pill.left, right: pill.right }}
              aria-hidden="true"
            />
          )}
          {navigation.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="site-nav__link roll-host"
              aria-current={active === item.id ? 'true' : undefined}
            >
              <RollText>{item.label}</RollText>
            </a>
          ))}
        </nav>

        <SegmentedControl
          className="theme-switch"
          aria-label="색상 모드"
          value={mode}
          onValueChange={(value) => setMode(value as ColorMode)}
        >
          <SegmentedControlItem value="system" aria-label="시스템 설정 따르기">
            자동
          </SegmentedControlItem>
          <SegmentedControlItem value="light-only" aria-label="라이트 모드">
            <Icon svg={<IconSunLine />} size="x4" />
          </SegmentedControlItem>
          <SegmentedControlItem value="dark-only" aria-label="다크 모드">
            <Icon svg={<IconMoonLine />} size="x4" />
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
    </header>
  )
}
