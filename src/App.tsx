import { useCallback, useRef, useState } from 'react'
import { SnackbarProvider } from 'seed-design/ui/snackbar'
import { DeckViewer } from './components/DeckViewer'
import { ProjectDialog } from './components/ProjectDialog'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { projects } from './data/projects'
import { useReveal } from './hooks/useReveal'
import { ActivitySection } from './sections/ActivitySection'
import { ContactSection } from './sections/ContactSection'
import { FeaturedSection } from './sections/FeaturedSection'
import { HeroSection } from './sections/HeroSection'
import { IndexSection } from './sections/IndexSection'
import { ProcessSection } from './sections/ProcessSection'

export function App() {
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  useReveal()

  const openProject = useCallback((slug: string) => {
    triggerRef.current = document.activeElement as HTMLElement | null
    setOpenSlug(slug)
  }, [])

  const closeProject = useCallback(() => {
    setOpenSlug(null)
    // Return focus to whatever opened the dialog.
    window.setTimeout(() => triggerRef.current?.focus(), 0)
  }, [])

  const [deckSlug, setDeckSlug] = useState<string | null>(null)
  const [startSlide, setStartSlide] = useState(1)
  const deckTriggerRef = useRef<HTMLElement | null>(null)

  const openSlugRef = useRef<string | null>(null)
  openSlugRef.current = openSlug

  const openDeck = useCallback((slug: string, slide = 1) => {
    setStartSlide(slide)
    // Opening a deck from the summary dialog replaces the dialog, and focus later returns to what opened the dialog.
    deckTriggerRef.current = openSlugRef.current === null ? (document.activeElement as HTMLElement | null) : triggerRef.current
    setOpenSlug(null)
    setDeckSlug(slug)
  }, [])

  const closeDeck = useCallback(() => {
    setDeckSlug(null)
    window.setTimeout(() => deckTriggerRef.current?.focus(), 0)
  }, [])

  const summaryFromDeck = useCallback((slug: string) => {
    setDeckSlug(null)
    triggerRef.current = deckTriggerRef.current
    setOpenSlug(slug)
  }, [])

  const project = projects.find((item) => item.slug === openSlug) ?? null
  const deckProject = projects.find((item) => item.slug === deckSlug) ?? null

  return (
    <SnackbarProvider>
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
      <SiteHeader />
      <main id="main">
        <HeroSection onOpenDeck={openDeck} />
        <FeaturedSection onOpenDeck={openDeck} onOpenProject={openProject} />
        <IndexSection onOpenDeck={openDeck} onOpenProject={openProject} />
        <ProcessSection onOpenProject={openProject} />
        <ActivitySection />
        <ContactSection />
      </main>
      <SiteFooter />
      <ProjectDialog project={project} onClose={closeProject} onOpenDeck={openDeck} />
      <DeckViewer project={deckProject} startSlide={startSlide} onClose={closeDeck} onSummary={summaryFromDeck} />
    </SnackbarProvider>
  )
}
