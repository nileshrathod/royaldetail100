import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CmsProvider } from './context/CmsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const ServicesOverviewPage = lazy(() =>
  import('./pages/ServicesOverviewPage').then((m) => ({ default: m.ServicesOverviewPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const ComparisonsPage = lazy(() =>
  import('./pages/ComparisonsPage').then((m) => ({ default: m.ComparisonsPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogPostPage = lazy(() =>
  import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[50vh] flex items-center justify-center px-5 py-20 text-sm text-[var(--text-muted)]"
    >
      Loading page…
    </div>
  );
}

function DynamicServiceRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <ServiceDetailPage slug={slug ?? ''} />;
}

function DynamicBlogPostRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <BlogPostPage slug={slug ?? ''} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <CmsProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Standalone Admin CMS route (lazy-loaded & noindex) */}
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/*" element={<AdminPage />} />

              {/* Public Website Routes */}
              <Route
                path="/"
                element={
                  <Layout>
                    <HomePage />
                  </Layout>
                }
              />
              <Route
                path="/services"
                element={
                  <Layout>
                    <ServicesOverviewPage />
                  </Layout>
                }
              />
              <Route
                path="/services/:slug"
                element={
                  <Layout>
                    <DynamicServiceRoute />
                  </Layout>
                }
              />
              <Route
                path="/gallery"
                element={
                  <Layout>
                    <GalleryPage />
                  </Layout>
                }
              />
              <Route
                path="/comparisons"
                element={
                  <Layout>
                    <ComparisonsPage />
                  </Layout>
                }
              />
              <Route path="/before-after" element={<Navigate to="/comparisons" replace />} />
              <Route path="/before-after/*" element={<Navigate to="/comparisons" replace />} />
              <Route
                path="/blog"
                element={
                  <Layout>
                    <BlogPage />
                  </Layout>
                }
              />
              <Route
                path="/blog/:slug"
                element={
                  <Layout>
                    <DynamicBlogPostRoute />
                  </Layout>
                }
              />
              <Route
                path="/about"
                element={
                  <Layout>
                    <AboutPage />
                  </Layout>
                }
              />
              <Route
                path="/contact"
                element={
                  <Layout>
                    <ContactPage />
                  </Layout>
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <Layout>
                    <PrivacyPolicyPage />
                  </Layout>
                }
              />
              <Route
                path="*"
                element={
                  <Layout>
                    <NotFoundPage />
                  </Layout>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </CmsProvider>
    </ThemeProvider>
  );
}
