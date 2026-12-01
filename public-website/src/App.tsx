import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import { SiteConfigProvider } from '@/contexts/SiteConfigContext'
import { BootSplash } from '@/components/layout/BootSplash'
import { MainLayout } from '@/components/layout/MainLayout'
import { HomePage } from '@/pages/HomePage'
import { AboutPage } from '@/pages/AboutPage'
import { OurStoryPage } from '@/pages/OurStoryPage'
import { BoardPage } from '@/pages/BoardPage'
import { GlobalTeamPage } from '@/pages/GlobalTeamPage'
import { BeliefsPage } from '@/pages/BeliefsPage'
import { PartnersPage } from '@/pages/PartnersPage'
import { ProgramsPage } from '@/pages/ProgramsPage'
import { ProgramDetailPage } from '@/pages/ProgramDetailPage'
import { ResourcesPage } from '@/pages/ResourcesPage'
import { StoriesPage } from '@/pages/StoriesPage'
import { StoryDetailPage } from '@/pages/StoryDetailPage'
import { TestimonialsPage } from '@/pages/TestimonialsPage'
import { BlogPage } from '@/pages/BlogPage'
import { BlogDetailPage } from '@/pages/BlogDetailPage'
import { EventsPage } from '@/pages/EventsPage'
import { EventDetailPage } from '@/pages/EventDetailPage'
import { GetInvolvedPage } from '@/pages/GetInvolvedPage'
import { DonatePage } from '@/pages/DonatePage'
import { ContactPage } from '@/pages/ContactPage'
import { SearchPage } from '@/pages/SearchPage'
import { LegalPage } from '@/pages/LegalPage'
import { CustomPage } from '@/pages/CustomPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      refetchOnWindowFocus: true,
      refetchOnMount: 'always',
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <SiteConfigProvider>
          <BootSplash />
          <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="about/our-story" element={<OurStoryPage />} />
              <Route path="about/board" element={<BoardPage />} />
              <Route path="about/global-team" element={<GlobalTeamPage />} />
              <Route path="about/beliefs" element={<BeliefsPage />} />
              <Route path="about/partners" element={<PartnersPage />} />
              <Route path="programs" element={<ProgramsPage />} />
              <Route path="programs/:slug" element={<ProgramDetailPage />} />
              <Route path="care-giver-program" element={<Navigate to="/programs/care-for-the-caregiver" replace />} />
              <Route path="resources" element={<ResourcesPage />} />
              <Route path="resources/stories" element={<StoriesPage />} />
              <Route path="resources/stories/:slug" element={<StoryDetailPage />} />
              <Route path="resources/testimonials" element={<TestimonialsPage />} />
              <Route path="resources/blog" element={<BlogPage />} />
              <Route path="resources/blog/:slug" element={<BlogDetailPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="events/:slug" element={<EventDetailPage />} />
              <Route path="get-involved" element={<GetInvolvedPage />} />
              <Route path="volunteer" element={<GetInvolvedPage />} />
              <Route path="join-us" element={<GetInvolvedPage />} />
              <Route path="donate" element={<DonatePage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="contact-us" element={<ContactPage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="privacy" element={<LegalPage />} />
              <Route path="privacy-policy" element={<LegalPage />} />
              <Route path="terms-of-use" element={<LegalPage />} />
              <Route path="cookie-notice" element={<LegalPage />} />
              <Route path="accessibility" element={<LegalPage />} />
              <Route path="*" element={<CustomPage />} />
            </Route>
          </Routes>
          </BrowserRouter>
        </SiteConfigProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}
