import IconArrowUpRightLine from '@karrotmarket/react-monochrome-icon/IconArrowUpRightLine'
import { SuffixIcon } from '@seed-design/react'
import { useEffect, useRef } from 'react'
import { ActionButton } from 'seed-design/ui/action-button'
import type { Project } from '../data/projects'

/** Full-screen viewer for a project's slide deck (public/case-studies/<slug>/index.html). */
export function DeckViewer({
  project,
  startSlide,
  onClose,
  onSummary,
}: {
  project: Project | null
  startSlide: number
  onClose: () => void
  onSummary: (slug: string) => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const open = Boolean(project?.deck)
  const src = project?.deck && startSlide > 1 ? `${project.deck}#${startSlide}` : project?.deck

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data === 'deck:close') onClose()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      className="deck-viewer"
      aria-label={project ? `${project.name} 발표 자료` : '발표 자료'}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {project?.deck && (
        <>
          <div className="deck-viewer__bar">
            <p className="deck-viewer__title">
              <strong>{project.name}</strong>
              <span>제작 과정 · ←/→로 넘기기, G로 전체 보기</span>
            </p>
            <div className="deck-viewer__tools">
              <ActionButton asChild variant="neutralSolid" size="small">
                <a href={project.presentation} download aria-label={`${project.name} PPTX 다운로드`}>PPTX ↓</a>
              </ActionButton>
              <ActionButton variant="neutralWeak" size="small" onClick={() => onSummary(project.slug)}>
                요약 보기
              </ActionButton>
              <ActionButton asChild variant="neutralWeak" size="small">
                <a href={src} target="_blank" rel="noreferrer">
                  새 탭
                  <SuffixIcon svg={<IconArrowUpRightLine />} />
                </a>
              </ActionButton>
              <ActionButton variant="neutralSolid" size="small" layout="iconOnly" aria-label="닫기" onClick={onClose}>
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </ActionButton>
            </div>
          </div>
          <iframe
            ref={frameRef}
            className="deck-viewer__frame"
            key={project.slug}
            src={src}
            allowFullScreen
            title={`${project.name} 제작 과정 발표 자료`}
            onLoad={() => {
              // Hand the keyboard to the deck so ←/→ work right away.
              frameRef.current?.focus()
              frameRef.current?.contentWindow?.focus()
            }}
          />
        </>
      )}
    </dialog>
  )
}
