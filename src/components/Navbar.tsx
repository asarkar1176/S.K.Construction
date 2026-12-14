import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute } from '../types/cms';
import { sanitizeSvg } from '../lib/svgLayers';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const { siteConfig, previewingDraft, setPreviewingDraft, publishSiteConfig, isAuthorizedAdmin } =
    useCms();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavLinks = siteConfig.navigation
    .filter((item) => item.visible && item.slug !== '/')
    .slice(0, 5);

  const sanitizedLogoSvg = siteConfig.logoSvg ? sanitizeSvg(siteConfig.logoSvg) : '';

  const handleLinkClick = (slug: PageRoute) => {
    setMobileOpen(false);
    onNavigate(slug);
  };

  return (
    <div className="sticky top-0 z-40">
      {previewingDraft && (
        <div
          className="text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-amber-300"
          style={{ backgroundColor: '#FEF3C7', color: '#0F223D' }}
        >
          <span className="font-medium">
            Previewing unsaved CMS draft changes
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="px-3 py-1 rounded border border-[#0F223D]/25 bg-white text-[#0F223D] font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Back to Editor
            </button>
            <button
              type="button"
              onClick={() => setPreviewingDraft(false)}
              className="px-3 py-1 rounded border border-[#0F223D]/25 bg-transparent text-[#0F223D] font-medium hover:bg-amber-200/60 transition-colors whitespace-nowrap shrink-0"
            >
              Exit Preview
            </button>
            {isAuthorizedAdmin && (
              <button
                type="button"
                onClick={() => publishSiteConfig()}
                className="px-3 py-1 rounded bg-[#0F223D] text-white font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Publish Changes
              </button>
            )}
          </div>
        </div>
      )}

      <header className="bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F223D] rounded"
          >
            {sanitizedLogoSvg ? (
              <span
                className="w-8 h-8 inline-flex items-center justify-center overflow-hidden shrink-0"
                dangerouslySetInnerHTML={{ __html: sanitizedLogoSvg }}
                aria-hidden="true"
              />
            ) : (
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="28" height="28" rx="4" fill={siteConfig.theme.primaryNavy} />
                <path
                  d="M7 21V11L14 6.5L21 11V21"
                  stroke={siteConfig.theme.accentGold}
                  strokeWidth="2.2"
                />
                <path d="M11 21V14.5H17V21" stroke="#FFFFFF" strokeWidth="1.8" />
              </svg>
            )}
            <span
              className="text-lg font-bold tracking-tight font-display"
              style={{ color: siteConfig.theme.primaryNavy }}
            >
              {siteConfig.logoText}
            </span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {visibleNavLinks.map((item) => {
              const isActive = currentRoute === item.slug;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.slug)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F223D] ${
                    isActive
                      ? 'text-[#0F223D] font-semibold'
                      : 'text-slate-600 hover:text-[#0F223D]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5"
                      style={{ backgroundColor: siteConfig.theme.accentGold }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu button on small viewports) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick(siteConfig.hero.primaryCtaTarget || '/contact')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F223D]"
              style={{
                backgroundColor: siteConfig.theme.accentGold,
                color: '#0F223D',
              }}
            >
              {siteConfig.hero.primaryCtaText || 'Request a Quote'}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1">
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentRoute === '/'
                  ? 'bg-slate-100 text-[#0F223D] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            {visibleNavLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.slug)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentRoute === item.slug
                    ? 'bg-slate-100 text-[#0F223D] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleLinkClick('/contact')}
                className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-center"
                style={{
                  backgroundColor: siteConfig.theme.accentGold,
                  color: '#0F223D',
                }}
              >
                {siteConfig.hero.primaryCtaText || 'Request a Quote'}
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
