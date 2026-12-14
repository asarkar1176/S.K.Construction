import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute } from '../types/cms';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { siteConfig } = useCms();
  const { about } = siteConfig;

  return (
    <div>
      {/* Header Banner */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-amber-300 tracking-wide">{about.subtitle}</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {about.title}
            </h1>
            <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
              {about.profileText}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/15">
              <ResilientImage
                src={about.bannerImageUrl}
                alt={about.bannerImageAlt}
                className="w-full h-full object-cover"
                fallbackTitle="S.K. Construction Leadership"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-slate-200 rounded-xl p-8 space-y-3">
            <p className="text-xs font-mono-tabular font-semibold text-slate-500">01. Mission</p>
            <h2 className="text-xl font-bold text-[#0F223D]">How We Deliver</h2>
            <p className="text-base text-slate-600 leading-relaxed">{about.mission}</p>
          </div>
          <div className="border border-slate-200 rounded-xl p-8 space-y-3">
            <p className="text-xs font-mono-tabular font-semibold text-slate-500">02. Vision</p>
            <h2 className="text-xl font-bold text-[#0F223D]">Where We Lead</h2>
            <p className="text-base text-slate-600 leading-relaxed">{about.vision}</p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.surfaceTint }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-semibold text-slate-500">Operating Principles</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D]">
              Core values guiding every jobsite.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.values.map((val, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tabular font-semibold text-[#0F223D]">
                    0{idx + 1}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#D99B1E]" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#0F223D]">{val.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">Leadership & Engineering</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D]">
                Senior project principals accountable on site.
              </h2>
            </div>
            <span className="text-sm font-mono-tabular font-semibold text-[#0F223D]">
              {about.experienceYears} Combined Practice
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.team.map((member) => {
              const initials = member.name
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('');
              return (
                <div
                  key={member.id}
                  className="border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-lg bg-[#0F223D] text-amber-300 flex items-center justify-center font-display font-bold text-base">
                      {initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F223D]">{member.name}</h3>
                      <p className="text-xs font-medium text-amber-700 mt-0.5">{member.role}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{member.bio}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                    <p className="font-medium text-slate-700">{member.specialty}</p>
                    <p className="font-mono-tabular">{member.experience}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-[#0F223D]">
              Speak directly with a S.K. Construction principal.
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Schedule a pre-construction consultation for your upcoming build.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0"
            style={{ backgroundColor: siteConfig.theme.accentGold, color: '#0F223D' }}
          >
            Contact Us
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
