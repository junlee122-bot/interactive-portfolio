import IconChevronRightLine from '@karrotmarket/react-monochrome-icon/IconChevronRightLine'
import { Badge, Icon, Text } from '@seed-design/react'
import { useState } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import { categoryLabels, projects, type ProjectCategory } from '../data/projects'
import { recentProjects } from '../data/recent'
import { TabPill } from '../motion/TabPill'

type Filter = 'all' | 'recent' | ProjectCategory

const filters: Filter[] = ['all', 'recent', 'design', 'ai', 'data', 'game', 'archive']

function filteredProjects(filter: Filter) {
  if (filter === 'recent') return recentProjects
  if (filter === 'all') return projects
  return projects.filter((project) => project.category === filter)
}

export function IndexSection({
  onOpenDeck,
  onOpenProject,
}: {
  onOpenDeck: (slug: string) => void
  onOpenProject: (slug: string) => void
}) {
  const [filter, setFilter] = useState<Filter>(() =>
    new URLSearchParams(window.location.search).get('work') === 'recent' ? 'recent' : 'all',
  )
  const visible = filteredProjects(filter)

  return (
    <section className="section section--tinted" id="index" aria-labelledby="index-title">
      <div className="container">
        <SectionHeading
          id="index-title"
          eyebrow="All projects"
          title="전체 작업"
          description="작업을 누르면 제작 과정과 결과를 볼 수 있습니다. 화면이나 방향이 크게 바뀐 작업은 후속편으로 나눴습니다."
        />

        <div className="index-filters">
          <TabPill
            label="분야로 거르기"
            value={filter}
            onChange={(value) => {
              setFilter(value)
              const url = new URL(window.location.href)
              if (value === 'recent') url.searchParams.set('work', 'recent')
              else url.searchParams.delete('work')
              window.history.replaceState(window.history.state, '', url)
            }}
            options={filters.map((value) => ({
              value,
              label: value === 'all' ? '전체' : value === 'recent' ? '최근 추가' : categoryLabels[value],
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
              <button type="button" className="project-row__summary" onClick={() => onOpenProject(project.slug)}>
                요약
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
