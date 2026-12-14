import React, { useState } from 'react';
import { ArrowUpRight, Lock, Mail, MapPin, Phone, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute } from '../types/cms';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { siteConfig, services } = useCms();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <footer
      className="text-slate-300 border-t border-slate-800"
      style={{ backgroundColor: siteConfig.theme.primaryNavy }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand Summary & Socials */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white tracking-tight font-display">
              {siteConfig.brandName}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {siteConfig.footer.companySummary}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium">
              <a
                href={siteConfig.contact.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-amber-300 transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <a
                href={siteConfig.contact.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-amber-300 transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <a
                href={siteConfig.contact.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-amber-300 transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <a
                href={siteConfig.contact.socialLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footer.quickLinks.map((link) => (
                <li key={link.slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.slug)}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Services */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Core Services</h3>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 6).map((srv) => (
                <li key={srv.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="text-slate-300 hover:text-white transition-colors text-left"
                  >
                    {srv.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Admin Portal */}
          <div className="space-y-3 text-sm">
            <h3 className="text-sm font-semibold text-white mb-4">Office & Contact</h3>
            <div className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-[#D99B1E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{siteConfig.contact.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Phone className="w-4 h-4 text-[#D99B1E] shrink-0" aria-hidden="true" />
              <a
                href={`tel:${siteConfig.contact.phone}`}
                className="hover:text-white transition-colors font-mono-tabular"
              >
                {siteConfig.contact.phone}
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Mail className="w-4 h-4 text-[#D99B1E] shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="hover:text-white transition-colors break-all"
              >
                {siteConfig.contact.email}
              </a>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: siteConfig.theme.accentGold,
                  color: '#0F223D',
                }}
              >
                Request a Quote
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>{siteConfig.footer.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <a href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-300 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Admin CMS
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Policy Dialog */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-policy-heading"
        >
          <div className="bg-white text-slate-800 max-w-lg w-full rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h3 id="privacy-policy-heading" className="text-lg font-bold text-[#0F223D]">
                {siteConfig.footer.privacyPolicyTitle}
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Close privacy policy"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="py-5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {siteConfig.footer.privacyPolicyContent}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="px-4 py-2 text-sm font-medium bg-[#0F223D] text-white rounded-lg hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
