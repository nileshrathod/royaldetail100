import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CmsProvider } from './context/CmsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ServicesOverviewPage } from './pages/ServicesOverviewPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { ComparisonsPage } from './pages/ComparisonsPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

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
          <Routes>
            {/* Standalone Admin CMS route (noindex) */}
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
        </BrowserRouter>
      </CmsProvider>
    </ThemeProvider>
  );
}
