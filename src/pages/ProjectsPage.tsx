import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, MapPin, Maximize2, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { PageRoute, ProjectCategory, ProjectItem } from '../types/cms';
import { ResilientImage } from '../components/ResilientImage';

interface ProjectsPageProps {
  onNavigate: (route: PageRoute, preselectService?: string) => void;
  initialSelectedProject?: ProjectItem | null;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Construction Management',
  'General Contracting',
  'Property Development',
  'Commercial',
  'Residential',
  'Renovation',
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  onNavigate,
  initialSelectedProject = null,
}) => {
  const { siteConfig, projects } = useCms();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Ongoing' | 'Completed'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    initialSelectedProject
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;
      return matchStatus && matchCategory;
    });
  }, [projects, statusFilter, categoryFilter]);

  return (
    <div>
      {/* Header */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold text-amber-300 tracking-wide">Project Portfolio</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Ongoing & Completed Builds
          </h1>
          <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
            {siteConfig.pagesContent.projectsIntro}
          </p>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="bg-white border-b border-slate-200 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Status Filter Segmented Buttons */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(['All', 'Ongoing', 'Completed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? 'bg-white text-[#0F223D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F223D]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-[#0F223D] text-white border-[#0F223D]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-[#0F223D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="bg-slate-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#0F223D]">
                No projects match the current filter selection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#0F223D] text-white rounded-lg"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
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
                        <span
                          className={`font-semibold ${
                            project.status === 'Ongoing' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#0F223D]">{project.title}</h2>
                      <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="truncate">{project.location}</span>
                        <span className="font-mono-tabular shrink-0">{project.areaSqFt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-[#0F223D] hover:bg-slate-50 transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Inspect Case Study
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Project Case Study Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full overflow-hidden my-8">
            <div className="aspect-[16/9] max-h-[340px] w-full bg-slate-100 relative">
              <ResilientImage
                src={selectedProject.imageUrl}
                alt={selectedProject.imageAlt}
                className="w-full h-full object-cover"
                fallbackTitle={selectedProject.title}
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/95 text-[#0F223D] hover:bg-white shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0F223D]">{selectedProject.status}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{selectedProject.areaSqFt}</span>
              </div>
              <h2 id="project-modal-title" className="text-2xl font-bold text-[#0F223D]">
                {selectedProject.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedProject.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    Location
                  </span>
                  <p className="font-semibold text-[#0F223D]">{selectedProject.location}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Timeline
                  </span>
                  <p className="font-semibold text-[#0F223D]">{selectedProject.completionDate}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-500">Client / Scope</span>
                  <p className="font-semibold text-[#0F223D]">{selectedProject.clientName}</p>
                </div>
              </div>

              {selectedProject.metrics && (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-[#0F223D]">
                  {selectedProject.metrics}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-[#0F223D]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cat = selectedProject.category;
                    setSelectedProject(null);
                    onNavigate('/contact', cat);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
                  style={{ backgroundColor: siteConfig.theme.accentGold, color: '#0F223D' }}
                >
                  Request Similar Build Quote
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
