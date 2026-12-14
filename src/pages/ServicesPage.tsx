import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute } from '../types/cms';
import { ResilientImage } from '../components/ResilientImage';

interface ServicesPageProps {
  onNavigate: (route: PageRoute, preselectService?: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const { siteConfig, services } = useCms();

  return (
    <div>
      {/* Header */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-3">
          <p className="text-xs font-semibold text-amber-300 tracking-wide">
            Capabilities & Delivery Disciplines
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Construction Management, Contracting & Development Services
          </h1>
          <p className="text-base text-slate-200 leading-relaxed">
            {siteConfig.pagesContent.servicesIntro}
          </p>
        </div>
      </section>

      {/* Services List */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {services.map((srv, idx) => (
            <article
              key={srv.id}
              className="border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div
                className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-slate-100 ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <ResilientImage
                  src={srv.imageUrl}
                  alt={srv.imageAlt}
                  className="w-full h-full object-cover min-h-[260px]"
                  fallbackTitle={srv.title}
                />
              </div>
              <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#0F223D]">
                      {srv.numberLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Service Scope</span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#0F223D]">{srv.title}</h2>
                  <p className="text-sm font-medium text-slate-700">{srv.summary}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{srv.description}</p>
                  <div className="pt-2">
                    <h3 className="text-xs font-semibold text-slate-500 mb-3">
                      Key Deliverables
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {srv.deliverables.map((deliv, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2
                            className="w-4 h-4 text-[#D99B1E] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact', srv.title)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: siteConfig.theme.accentGold,
                      color: '#0F223D',
                    }}
                  >
                    Request Quote for {srv.title}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
