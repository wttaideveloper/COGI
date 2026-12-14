import { lazy } from 'react'
import { HomePage } from '@/pages/HomePage'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import { SiteConfigProvider } from '@/contexts/SiteConfigContext'
import { BootSplash } from '@/components/layout/BootSplash'
import { MainLayout } from '@/components/layout/MainLayout'

// The homepage loads with the app; every other page downloads only when it is first visited.
const HomeDesign2Page = lazy(() => import('@/pages/HomeDesign2Page').then(module => ({ default: module.HomeDesign2Page })))
const HomeDesignPage = lazy(() => import('@/pages/HomeDesignPage').then(module => ({ default: module.HomeDesignPage })))
const AboutPage = lazy(() => import('@/pages/AboutPage').then(module => ({ default: module.AboutPage })))
const OurStoryPage = lazy(() => import('@/pages/OurStoryPage').then(module => ({ default: module.OurStoryPage })))
const BoardPage = lazy(() => import('@/pages/BoardPage').then(module => ({ default: module.BoardPage })))
const GlobalTeamPage = lazy(() => import('@/pages/GlobalTeamPage').then(module => ({ default: module.GlobalTeamPage })))
const BeliefsPage = lazy(() => import('@/pages/BeliefsPage').then(module => ({ default: module.BeliefsPage })))
const PartnersPage = lazy(() => import('@/pages/PartnersPage').then(module => ({ default: module.PartnersPage })))
const ProgramsPage = lazy(() => import('@/pages/ProgramsPage').then(module => ({ default: module.ProgramsPage })))
const ProgramDetailPage = lazy(() => import('@/pages/ProgramDetailPage').then(module => ({ default: module.ProgramDetailPage })))
const ResourcesPage = lazy(() => import('@/pages/ResourcesPage').then(module => ({ default: module.ResourcesPage })))
const StoriesPage = lazy(() => import('@/pages/StoriesPage').then(module => ({ default: module.StoriesPage })))
const StoryDetailPage = lazy(() => import('@/pages/StoryDetailPage').then(module => ({ default: module.StoryDetailPage })))
const TestimonialsPage = lazy(() => import('@/pages/TestimonialsPage').then(module => ({ default: module.TestimonialsPage })))
const BlogPage = lazy(() => import('@/pages/BlogPage').then(module => ({ default: module.BlogPage })))
const BlogDetailPage = lazy(() => import('@/pages/BlogDetailPage').then(module => ({ default: module.BlogDetailPage })))
const EventsPage = lazy(() => import('@/pages/EventsPage').then(module => ({ default: module.EventsPage })))
const EventDetailPage = lazy(() => import('@/pages/EventDetailPage').then(module => ({ default: module.EventDetailPage })))
const GetInvolvedPage = lazy(() => import('@/pages/GetInvolvedPage').then(module => ({ default: module.GetInvolvedPage })))
const DonatePage = lazy(() => import('@/pages/DonatePage').then(module => ({ default: module.DonatePage })))
const ContactPage = lazy(() => import('@/pages/ContactPage').then(module => ({ default: module.ContactPage })))
const SearchPage = lazy(() => import('@/pages/SearchPage').then(module => ({ default: module.SearchPage })))
const LegalPage = lazy(() => import('@/pages/LegalPage').then(module => ({ default: module.LegalPage })))
const CustomPage = lazy(() => import('@/pages/CustomPage').then(module => ({ default: module.CustomPage })))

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
              <Route path="home-design" element={<HomeDesignPage />} />
              <Route path="home-design-2" element={<HomeDesign2Page />} />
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
