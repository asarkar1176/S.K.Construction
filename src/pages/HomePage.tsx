import React from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute, ProjectItem } from '../types/cms';
import { ResilientImage } from '../components/ResilientImage';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectProject }) => {
  const { siteConfig, services, projects, testimonials } = useCms();

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const featuredTestimonials = testimonials.filter((t) => t.featured).slice(0, 3);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide">
                {siteConfig.hero.eyebrow}
              </p>
              <h1
                className="font-bold text-white leading-[1.1] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                {siteConfig.hero.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {siteConfig.hero.subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(siteConfig.hero.primaryCtaTarget || '/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: siteConfig.theme.accentGold,
                    color: '#0F223D',
                  }}
                >
                  {siteConfig.hero.primaryCtaText}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(siteConfig.hero.secondaryCtaTarget || '/projects')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  {siteConfig.hero.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[380px] rounded-xl overflow-hidden border border-white/15">
                <ResilientImage
                  src={siteConfig.hero.bannerImageUrl}
                  alt={siteConfig.hero.bannerImageAlt}
                  className="w-full h-full object-cover"
                  fallbackTitle={siteConfig.brandName}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-100">
                  <span>Active Commercial & Structural Delivery</span>
                  <span className="font-mono-tabular text-amber-300">{siteConfig.about.experienceYears}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Stats Strip directly below hero split */}
          <div className="mt-12 pt-10 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {siteConfig.stats.slice(0, 4).map((stat) => (
              <div key={stat.id} className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-bold text-white font-mono-tabular">
                    {stat.value}
                  </span>
                  <span className="text-xs font-medium text-amber-300">{stat.unit}</span>
                </div>
                <p className="text-sm font-semibold text-slate-100">{stat.label}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{stat.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-slate-500 mb-3">
                01. Company Overview
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D] tracking-tight">
                {siteConfig.intro.title}
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-base text-slate-600 leading-relaxed">
                {siteConfig.intro.description}
              </p>
              <p className="text-base font-medium text-[#0F223D] leading-relaxed pt-4 border-t border-slate-200">
                {siteConfig.intro.highlightQuote}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F223D] hover:underline"
                >
                  About S.K. Construction & Leadership
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Services (Asymmetric Numbered Capabilities) */}
      <section className="py-16 lg:py-20 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.surfaceTint }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-slate-500">
                02. Core Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D] tracking-tight">
                Construction services engineered for predictable outcomes.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F223D] hover:underline whitespace-nowrap shrink-0"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.slice(0, 6).map((srv, idx) => (
              <div
                key={srv.id}
                className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#0F223D]">
                      {srv.numberLabel}
                    </span>
                    <span>Core Discipline</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F223D]">{srv.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{srv.summary}</p>
                  <ul className="pt-2 space-y-1.5">
                    {srv.deliverables.slice(0, 3).map((deliv, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D99B1E] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-5 mt-5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F223D] hover:underline"
                  >
                    Inspect Scope & Deliverables
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Projects */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-slate-500">
                03. Selected Portfolio
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D] tracking-tight">
                Featured commercial, residential, and mixed-use builds.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projects')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F223D] hover:underline whitespace-nowrap shrink-0"
            >
              View Full Portfolio
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={project.imageUrl}
                    alt={project.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    fallbackTitle={project.title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#0F223D]">{project.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.location}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F223D]">{project.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-mono-tabular text-slate-600 truncate">
                      {project.areaSqFt}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(project);
                        onNavigate('/projects');
                      }}
                      className="text-xs font-semibold text-[#0F223D] hover:underline whitespace-nowrap shrink-0"
                    >
                      Project Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Client Testimonials (Adjacent to Portfolio Proof) */}
      <section className="py-16 lg:py-20 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.surfaceTint }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-semibold tracking-wide text-slate-500">
              04. Client Outcomes
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F223D] tracking-tight">
              Verified partner feedback across completed builds.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredTestimonials.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-500">{item.projectType}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">“{item.quote}”</p>
                </div>
                <div className="pt-4 border-t border-slate-100 space-y-1">
                  <p className="text-sm font-bold text-[#0F223D]">{item.clientName}</p>
                  <p className="text-xs text-slate-600">
                    {item.role} · {item.organization}
                  </p>
                  {item.outcomeMetric && (
                    <p className="text-xs font-mono-tabular font-medium text-amber-700 pt-1">
                      {item.outcomeMetric}
                    </p>
                  )}
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Request a Quote CTA Band */}
      <section className="py-16 lg:py-20" style={{ backgroundColor: siteConfig.theme.charcoal }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Planning a commercial build, renovation, or residential development?
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Submit your site parameters or architectural drawings for a pre-construction feasibility review and itemized estimate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-6 py-3.5 rounded-lg text-sm font-semibold transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: siteConfig.theme.accentGold,
                color: '#0F223D',
              }}
            >
              Request a Quote
            </button>
            <a
              href={siteConfig.contact.socialLinks.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-lg text-sm font-semibold border border-white/25 text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
