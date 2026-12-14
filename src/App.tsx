/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { CmsProvider, useCms } from './context/CmsContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServicesPage } from './pages/ServicesPage';
import { BlogPost, PageRoute, ProjectItem } from './types/cms';

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/about',
  '/services',
  '/projects',
  '/blog',
  '/contact',
  '/admin',
];

function normalizeRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as PageRoute) ? (clean as PageRoute) : '/';
}

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector(selector);
  if (el && content) {
    el.setAttribute('content', content);
  }
}

function AppShell() {
  const { siteConfig } = useCms();
  const [route, setRoute] = useState<PageRoute>(() => normalizeRoute(window.location.pathname));
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dynamic SEO metadata
  useEffect(() => {
    const seo = siteConfig.seo;
    let title = seo.homeTitle;
    let description = seo.homeDescription;

    if (route === '/about') {
      title = seo.aboutTitle;
      description = seo.aboutDescription;
    } else if (route === '/services') {
      title = seo.servicesTitle;
      description = seo.servicesDescription;
    } else if (route === '/projects') {
      title = selectedProject?.seoTitle || seo.projectsTitle;
      description = selectedProject?.seoDescription || seo.projectsDescription;
    } else if (route === '/blog') {
      title = selectedPost?.seoTitle || seo.blogTitle;
      description = selectedPost?.seoDescription || seo.blogDescription;
    } else if (route === '/contact') {
      title = seo.contactTitle;
      description = seo.contactDescription;
    } else if (route === '/admin') {
      title = `CMS Admin | ${siteConfig.brandName}`;
      description = `${siteConfig.brandName} content management and media studio.`;
    }

    document.title = title;
    updateMetaTag('meta[name="description"]', description);
    updateMetaTag('meta[property="og:title"]', title);
    updateMetaTag('meta[property="og:description"]', description);
  }, [route, siteConfig, selectedPost, selectedProject]);

  const navigate = (nextRoute: PageRoute, serviceArg?: string) => {
    setPreselectedService(serviceArg);
    if (nextRoute !== '/blog') {
      setSelectedPost(null);
    }
    if (nextRoute !== '/projects') {
      setSelectedProject(null);
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === '/admin') {
    return <AdminDashboard onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1E242B]">
      <Navbar currentRoute={route} onNavigate={navigate} />
      <main className="flex-1">
        {route === '/' && (
          <HomePage
            onNavigate={navigate}
            onSelectProject={(prj) => setSelectedProject(prj)}
          />
        )}
        {route === '/about' && <AboutPage onNavigate={navigate} />}
        {route === '/services' && <ServicesPage onNavigate={navigate} />}
        {route === '/projects' && (
          <ProjectsPage
            onNavigate={navigate}
            initialSelectedProject={selectedProject}
          />
        )}
        {route === '/blog' && (
          <BlogPage
            onNavigate={navigate}
            selectedPost={selectedPost}
            onSelectPost={setSelectedPost}
          />
        )}
        {route === '/contact' && <ContactPage preselectedService={preselectedService} />}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <AppShell />
        </CmsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
