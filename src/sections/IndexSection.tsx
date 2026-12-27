import IconChevronRightLine from '@karrotmarket/react-monochrome-icon/IconChevronRightLine'
import { Badge, Icon, Text } from '@seed-design/react'
import { useState } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import { categoryLabels, projects, type ProjectCategory } from '../data/projects'
import { recentProjects } from '../data/recent'
import { videoSlides } from '../data/videos'
import { TabPill } from '../motion/TabPill'

type Filter = 'all' | 'recent' | 'video' | ProjectCategory

const filters: Filter[] = ['all', 'recent', 'video', 'design', 'ai', 'data', 'game', 'archive']

function filteredProjects(filter: Filter) {
  if (filter === 'video') return projects.filter((project) => videoSlides[project.slug])
  if (filter === 'recent') return recentProjects
  if (filter === 'all') return projects
  return projects.filter((project) => project.category === filter)
}

export function IndexSection({
  onOpenDeck,
  onOpenProject,
}: {
  onOpenDeck: (slug: string, slide?: number) => void
  onOpenProject: (slug: string) => void
}) {
  const [filter, setFilter] = useState<Filter>(() => {
    const work = new URLSearchParams(window.location.search).get('work')
    return filters.find((item) => item === work) ?? 'all'
  })
  const visible = filteredProjects(filter)

  return (
    <section className="section section--tinted" id="index" aria-labelledby="index-title">
      <div className="container">
        <SectionHeading
          id="index-title"
          eyebrow="All projects"
          title="전체 작업"
          description="작품을 눌러 제작 과정을 보거나 PPTX를 내려받을 수 있습니다. 영상이 있는 작품은 ‘영상’에서 모아 볼 수 있습니다."
        />

        <div className="index-filters">
          <TabPill
            label="분야로 거르기"
            value={filter}
            onChange={(value) => {
              setFilter(value)
              const url = new URL(window.location.href)
              if (value !== 'all') url.searchParams.set('work', value)
              else url.searchParams.delete('work')
              window.history.replaceState(window.history.state, '', url)
            }}
            options={filters.map((value) => ({
              value,
              label: value === 'all' ? '전체' : value === 'recent' ? '최근 추가' : value === 'video' ? '영상' : categoryLabels[value],
              count: filteredProjects(value).length,
            }))}
          />
        </div>

        <ul className="project-index" aria-live="polite">
          {visible.map((project) => (
            <li key={project.slug} className="project-row-wrap">
              <button
                type="button"
                className="project-row"
                data-recent={recentProjects.includes(project) || undefined}
                onClick={() => (project.deck ? onOpenDeck(project.slug) : onOpenProject(project.slug))}
                aria-label={`${project.name}: ${project.tagline}. 발표 자료 열기`}
              >
                {project.image && <img className="project-row__thumb" src={project.image} alt="" loading="lazy" />}
                <span className="project-row__period">{project.period}</span>
                <span className="project-row__main">
                  <Text textStyle="t5Bold">{project.name}</Text>
                  <Text textStyle="t4Regular" color="fg.neutralMuted">
                    {project.tagline}
                  </Text>
                </span>
                <span className="project-row__badges">
                  {project.badges.slice(0, 2).map((badge) => (
                    <Badge key={badge} tone={badge === '라이브' ? 'positive' : 'neutral'} variant="weak">
                      {badge}
                    </Badge>
                  ))}
                </span>
                <Icon svg={<IconChevronRightLine />} size="x5" color="fg.neutralSubtle" />
              </button>
              <div className="project-row__actions">
                {videoSlides[project.slug] && (
                  <button type="button" className="project-row__video" onClick={() => onOpenDeck(project.slug, videoSlides[project.slug])}
                    aria-label={`${project.name} 영상 보기`}>▶ 영상</button>
                )}
                <button type="button" className="project-row__summary" onClick={() => onOpenProject(project.slug)}
                  aria-label={`${project.name} 요약`}>요약</button>
                <a href={project.presentation} download aria-label={`${project.name} PPTX 다운로드`}>PPTX ↓</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
