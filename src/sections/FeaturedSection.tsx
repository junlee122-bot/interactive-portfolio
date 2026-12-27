import { SectionHeading } from '../components/SectionHeading'
import { SwipeDeck } from '../components/SwipeDeck'
import { featuredProjects } from '../data/projects'

export function FeaturedSection({
  onOpenDeck,
  onOpenProject,
}: {
  onOpenDeck: (slug: string) => void
  onOpenProject: (slug: string) => void
}) {
  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="container">
        <SectionHeading
          id="work-title"
          eyebrow="Selected work"
          title="대표 작업"
          description="카드를 옆으로 밀어 넘겨 보세요. 카드를 누르면 화면과 단계별 기록을 담은 제작 과정 발표 자료가 열립니다."
        />
        <div className="reveal">
          <SwipeDeck items={featuredProjects} onOpenDeck={onOpenDeck} onOpenSummary={onOpenProject} />
        </div>
      </div>
    </section>
  )
}
