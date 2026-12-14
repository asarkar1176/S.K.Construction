import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  generateChromeExtensionZip,
  generateStaticHtmlExport,
  triggerHtmlDownload,
  triggerZipDownload,
} from '../lib/exportStaticHtml';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import {
  BlogPost,
  PageRoute,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  TestimonialItem,
} from '../types/cms';
import { LayeredSvgStudio } from '../components/admin/LayeredSvgStudio';

interface AdminDashboardProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminTab =
  | 'content'
  | 'theme'
  | 'media'
  | 'projects'
  | 'services'
  | 'blog'
  | 'testimonials'
  | 'seo'
  | 'enquiries';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const {
    authReady,
    user,
    isAuthorizedAdmin,
    demoAdminMode,
    setDemoAdminMode,
    hasFirestoreConfigDoc,
    loginWithGoogle,
    logout,
    draftConfig,
    setDraftConfig,
    hasUnsavedDraft,
    setPreviewingDraft,
    discardDraft,
    publishSiteConfig,
    services,
    projects,
    posts,
    testimonials,
    media,
    enquiries,
    saveService,
    deleteService,
    saveProject,
    deleteProject,
    savePost,
    deletePost,
    saveTestimonial,
    deleteTestimonial,
    saveMediaAsset,
    deleteMediaAsset,
    updateEnquiryStatus,
    deleteEnquiry,
    seedDefaultsToFirestore,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>('content');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  // Selected edit forms
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);

  const imageOptions = media.filter((m) => m.type === 'image');

  const handlePublish = async () => {
    setSaving(true);
    setStatusBanner(null);
    try {
      await publishSiteConfig();
      setStatusBanner({
        type: 'ok',
        text: isAuthorizedAdmin
          ? 'Changes published persistently to Cloud Firestore.'
          : 'Changes applied to local Demo Sandbox session.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to publish changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedFirestore = async () => {
    setSaving(true);
    setStatusBanner(null);
    try {
      await seedDefaultsToFirestore();
      setStatusBanner({
        type: 'ok',
        text: 'Default S.K. Construction catalog seeded to Firestore.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to seed Firestore.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Auth Gate Screen
  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 p-6">
        <p className="text-sm text-slate-600">Checking authentication status...</p>
      </div>
    );
  }

  if (!isAuthorizedAdmin && !demoAdminMode) {
    return (
      <div className="min-h-[80vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-[#0F223D] text-amber-300 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-[#0F223D]">S.K. Construction CMS</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with an authorized Google Admin account ({BOOTSTRAPPED_ADMIN_EMAIL}) for persistent Cloud Firestore editing, or enter Demo Sandbox Mode to test CMS controls locally.
            </p>
          </div>

          {user && !isAuthorizedAdmin && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-semibold">Signed in as {user.email}</p>
              <p>
                This account does not have Firestore Admin write permissions. You can sign out and switch accounts, or explore the UI in Demo Sandbox Mode.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0F223D] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <LogIn className="w-4 h-4" />
              Sign In with Google (Cloud CMS)
            </button>

            <button
              type="button"
              onClick={() => setDemoAdminMode(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-200 text-[#0F223D] text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Enter Demo Sandbox Mode (Local Session)
            </button>

            {user && (
              <button
                type="button"
                onClick={logout}
                className="w-full text-xs text-slate-500 hover:text-[#0F223D] py-1"
              >
                Sign out of {user.email}
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F223D]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'content', label: 'Pages & Text', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'theme', label: 'Theme & Nav', icon: <Palette className="w-4 h-4" /> },
    { id: 'media', label: 'Media & SVG Layers', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'services', label: 'Services', icon: <Wrench className="w-4 h-4" /> },
    { id: 'blog', label: 'Blog Posts', icon: <FileText className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Testimonials', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO & Contact', icon: <Globe className="w-4 h-4" /> },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0F223D] text-slate-200 shrink-0 flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white font-display">CMS Admin</span>
              <span className="text-[11px] font-mono-tabular text-amber-300">
                {isAuthorizedAdmin ? 'Cloud Connected' : 'Demo Sandbox'}
              </span>
            </div>
            <p className="text-xs text-slate-300 truncate">
              {user?.email || 'Local Sandbox Session'}
            </p>
          </div>

          <nav className="p-3 space-y-1 overflow-x-auto flex lg:flex-col gap-1 lg:gap-0">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          {isAuthorizedAdmin && !hasFirestoreConfigDoc && (
            <button
              type="button"
              onClick={handleSeedFirestore}
              disabled={saving}
              className="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-amber-400 text-[#0F223D] hover:bg-amber-300 transition-colors"
            >
              Initialize Firestore Data
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/10 text-white hover:bg-white/15"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Public Site
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Admin Console / {navTabs.find((t) => t.id === activeTab)?.label}
            </p>
            <h1 className="text-lg font-bold text-[#0F223D]">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasUnsavedDraft && (
              <button
                type="button"
                onClick={discardDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard Draft
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                setSaving(true);
                try {
                  const html = await generateStaticHtmlExport({
                    siteConfig: draftConfig,
                    services,
                    projects,
                    posts,
                    testimonials,
                  });
                  triggerHtmlDownload(html, 'sk-construction.html');
                  setStatusBanner({
                    type: 'ok',
                    text: 'Downloaded sk-construction.html (Chrome HTML Document) for third-party hosting.',
                  });
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-[#0F223D] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Download .html
            </button>
            <button
              type="button"
              onClick={async () => {
                setSaving(true);
                try {
                  const zipBlob = await generateChromeExtensionZip({
                    siteConfig: draftConfig,
                    services,
                    projects,
                    posts,
                    testimonials,
                  });
                  triggerZipDownload(zipBlob, 'sk-construction-chrome-extension.zip');
                  setStatusBanner({
                    type: 'ok',
                    text: 'Downloaded Chrome Extension MV3 package (manifest.json, index.html, styles.css, app.js). Unzip and load via chrome://extensions.',
                  });
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-[#0F223D] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Chrome Extension (.zip)
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewingDraft(true);
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-[#0F223D] hover:bg-slate-50"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview Site
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
              style={{ backgroundColor: '#D99B1E', color: '#0F223D' }}
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : isAuthorizedAdmin ? 'Publish to Cloud' : 'Apply Draft'}
            </button>
          </div>
        </header>

        <main className="p-6 max-w-6xl w-full space-y-6">
          {!isAuthorizedAdmin && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
              <span>
                <strong>Demo Sandbox Mode:</strong> Edits preview live in this browser session. Sign in with an authorized Google Admin account to persist changes to Cloud Firestore.
              </span>
              <button
                type="button"
                onClick={loginWithGoogle}
                className="px-3 py-1.5 rounded bg-[#0F223D] text-white font-semibold"
              >
                Sign In with Google
              </button>
            </div>
          )}

          {statusBanner && (
            <div
              role="status"
              className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
                statusBanner.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* TAB 1: Pages & Text */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              {/* Hero Banner Editor */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">Home Hero Banner & CTAs</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Eyebrow Line
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.eyebrow}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, eyebrow: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Main Headline
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.headline}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, headline: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Subheadline
                    </label>
                    <textarea
                      rows={2}
                      value={draftConfig.hero.subheadline}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, subheadline: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Primary CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.primaryCtaText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, primaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Secondary CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.secondaryCtaText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, secondaryCtaText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hero Banner Image (Choose from Media Library)
                    </label>
                    <select
                      value={draftConfig.hero.bannerImageUrl}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, bannerImageUrl: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      {imageOptions.map((img) => (
                        <option key={img.id} value={img.url}>
                          {img.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hero Image Alt Text (SEO)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.bannerImageAlt}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, bannerImageAlt: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Company Introduction & Stats */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Company Introduction & Key Statistics
                </h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={draftConfig.intro.title}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        intro: { ...prev.intro, title: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    aria-label="Intro title"
                  />
                  <textarea
                    rows={3}
                    value={draftConfig.intro.description}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        intro: { ...prev.intro, description: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    aria-label="Intro description"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  {draftConfig.stats.map((st, idx) => (
                    <div key={st.id} className="p-3 rounded-lg border border-slate-200 space-y-2">
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...draftConfig.stats];
                          next[idx] = { ...st, value: e.target.value };
                          setDraftConfig((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2 py-1 text-sm font-mono-tabular font-bold border border-slate-200 rounded"
                        placeholder="Value"
                      />
                      <input
                        type="text"
                        value={st.unit}
                        onChange={(e) => {
                          const next = [...draftConfig.stats];
                          next[idx] = { ...st, unit: e.target.value };
                          setDraftConfig((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                        placeholder="Unit"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...draftConfig.stats];
                          next[idx] = { ...st, label: e.target.value };
                          setDraftConfig((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                        placeholder="Label"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* About Us Content */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">
                  About Us, Mission & Vision
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      About Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.about.title}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, title: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Company Profile
                    </label>
                    <textarea
                      rows={3}
                      value={draftConfig.about.profileText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, profileText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Mission Statement
                    </label>
                    <textarea
                      rows={3}
                      value={draftConfig.about.mission}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, mission: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Vision Statement
                    </label>
                    <textarea
                      rows={3}
                      value={draftConfig.about.vision}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          about: { ...prev.about, vision: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Theme, Branding, Nav & Footer */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Branding, Colors & Typography
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={draftConfig.brandName}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({ ...prev, brandName: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Header Wordmark Text
                    </label>
                    <input
                      type="text"
                      value={draftConfig.logoText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({ ...prev, logoText: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Custom SVG Logo
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig((prev) => ({ ...prev, logoSvg: '' }))
                      }
                      className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50"
                    >
                      {draftConfig.logoSvg ? 'Reset to Default Emblem' : 'Using Default Emblem'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Primary Navy Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draftConfig.theme.primaryNavy}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, primaryNavy: e.target.value },
                          }))
                        }
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <span className="text-xs font-mono-tabular">
                        {draftConfig.theme.primaryNavy}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Construction Gold Accent
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draftConfig.theme.accentGold}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, accentGold: e.target.value },
                          }))
                        }
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <span className="text-xs font-mono-tabular">
                        {draftConfig.theme.accentGold}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Charcoal Surface Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draftConfig.theme.charcoal}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, charcoal: e.target.value },
                          }))
                        }
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <span className="text-xs font-mono-tabular">
                        {draftConfig.theme.charcoal}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Display Heading Font
                    </label>
                    <select
                      value={draftConfig.theme.displayFont}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            displayFont: e.target.value as typeof prev.theme.displayFont,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="Outfit">Outfit (Architectural Geometric)</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Playfair Display">Playfair Display (Editorial)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Body Copy Font
                    </label>
                    <select
                      value={draftConfig.theme.bodyFont}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            bodyFont: e.target.value as typeof prev.theme.bodyFont,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="DM Sans">DM Sans</option>
                      <option value="Public Sans">Public Sans</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Navigation Menu Manager */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">Navigation Menu Links</h2>
                <div className="space-y-2.5">
                  {draftConfig.navigation.map((nav, idx) => (
                    <div
                      key={nav.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                        <span className="text-xs font-mono-tabular text-slate-500 w-20">
                          {nav.slug}
                        </span>
                        <input
                          type="text"
                          value={nav.label}
                          onChange={(e) => {
                            const next = [...draftConfig.navigation];
                            next[idx] = { ...nav, label: e.target.value };
                            setDraftConfig((prev) => ({ ...prev, navigation: next }));
                          }}
                          className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg flex-1"
                        />
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={nav.visible}
                          onChange={(e) => {
                            const next = [...draftConfig.navigation];
                            next[idx] = { ...nav, visible: e.target.checked };
                            setDraftConfig((prev) => ({ ...prev, navigation: next }));
                          }}
                        />
                        Show in Header
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer & Privacy Policy */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Footer & Privacy Policy
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Footer Company Summary
                    </label>
                    <textarea
                      rows={2}
                      value={draftConfig.footer.companySummary}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, companySummary: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Copyright Notice
                    </label>
                    <input
                      type="text"
                      value={draftConfig.footer.copyrightText}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, copyrightText: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Privacy Policy Text
                    </label>
                    <textarea
                      rows={3}
                      value={draftConfig.footer.privacyPolicyContent}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, privacyPolicyContent: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Media & Editable SVG Layers */}
          {activeTab === 'media' && (
            <LayeredSvgStudio
              media={media}
              isAuthorizedAdmin={isAuthorizedAdmin}
              onSaveMedia={saveMediaAsset}
              onDeleteMedia={deleteMediaAsset}
              onSetAsSiteLogo={(svgContent) =>
                setDraftConfig((prev) => ({ ...prev, logoSvg: svgContent }))
              }
            />
          )}

          {/* TAB 4: Projects Manager */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Portfolio Projects ({projects.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      id: `prj-${Date.now()}`,
                      title: '',
                      slug: '',
                      category: 'Commercial',
                      status: 'Ongoing',
                      location: '',
                      completionDate: 'Estimated 2027',
                      areaSqFt: '',
                      summary: '',
                      description: '',
                      clientName: '',
                      metrics: '',
                      imageUrl: imageOptions[0]?.url || '',
                      imageAlt: '',
                      seoTitle: '',
                      seoDescription: '',
                      featured: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F223D] text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Project
                </button>
              </div>

              {editingProject && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="text-sm font-bold text-[#0F223D]">Edit Project Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          title: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        })
                      }
                      placeholder="Project Title"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <select
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="Construction Management">Construction Management</option>
                      <option value="General Contracting">General Contracting</option>
                      <option value="Property Development">Property Development</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Residential">Residential</option>
                      <option value="Renovation">Renovation</option>
                    </select>
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as 'Ongoing' | 'Completed',
                        })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <input
                      type="text"
                      value={editingProject.location}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, location: e.target.value })
                      }
                      placeholder="Location"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingProject.areaSqFt}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, areaSqFt: e.target.value })
                      }
                      placeholder="Area (e.g. 120,000 sq. ft.)"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingProject.completionDate}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, completionDate: e.target.value })
                      }
                      placeholder="Completion Date"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <select
                      value={editingProject.imageUrl}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, imageUrl: e.target.value })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      {imageOptions.map((img) => (
                        <option key={img.id} value={img.url}>
                          {img.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editingProject.imageAlt}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, imageAlt: e.target.value })
                      }
                      placeholder="Image Alt Text"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={editingProject.summary}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, summary: e.target.value })
                      }
                      placeholder="Short Summary"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      value={editingProject.description}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, description: e.target.value })
                      }
                      placeholder="Full Project Scope & Case Study Description"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="px-4 py-2 text-xs font-medium text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingProject.title.trim()) return;
                        await saveProject(editingProject);
                        setEditingProject(null);
                        setStatusBanner({ type: 'ok', text: 'Project saved.' });
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F223D] text-white"
                    >
                      Save Project
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-bold text-[#0F223D]">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.category} · {p.status} · {p.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProject(p)}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Services Manager */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Core Services ({services.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingService({
                      id: `srv-${Date.now()}`,
                      order: services.length + 1,
                      numberLabel: `0${services.length + 1}`,
                      title: '',
                      slug: '',
                      summary: '',
                      description: '',
                      deliverables: ['Pre-construction review', 'Schedule management'],
                      iconName: 'Building2',
                      imageUrl: imageOptions[0]?.url || '',
                      imageAlt: '',
                      featured: false,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F223D] text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Service
                </button>
              </div>

              {editingService && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          title: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        })
                      }
                      placeholder="Service Title"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingService.numberLabel}
                      onChange={(e) =>
                        setEditingService({ ...editingService, numberLabel: e.target.value })
                      }
                      placeholder="Editorial Number (e.g. 01)"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={editingService.summary}
                      onChange={(e) =>
                        setEditingService({ ...editingService, summary: e.target.value })
                      }
                      placeholder="Short Summary"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      value={editingService.description}
                      onChange={(e) =>
                        setEditingService({ ...editingService, description: e.target.value })
                      }
                      placeholder="Full Description"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingService.deliverables.join(', ')}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          deliverables: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Deliverables (comma-separated)"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="px-4 py-2 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingService.title.trim()) return;
                        await saveService(editingService);
                        setEditingService(null);
                        setStatusBanner({ type: 'ok', text: 'Service saved.' });
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F223D] text-white"
                    >
                      Save Service
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {services.map((srv) => (
                  <div key={srv.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0F223D]">
                        {srv.numberLabel}. {srv.title}
                      </p>
                      <p className="text-xs text-slate-500">{srv.summary}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingService(srv)}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteService(srv.id)}
                        aria-label={`Delete ${srv.title}`}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: Blog Manager */}
          {activeTab === 'blog' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Blog Articles ({posts.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPost({
                      id: `post-${Date.now()}`,
                      title: '',
                      slug: '',
                      category: 'Construction Management',
                      excerpt: '',
                      content: '',
                      authorName: 'S.K. Engineering Editorial',
                      authorRole: 'Project Advisory Team',
                      publishedDate: new Date().toISOString().split('T')[0],
                      status: 'published',
                      imageUrl: imageOptions[0]?.url || '',
                      imageAlt: '',
                      seoTitle: '',
                      seoDescription: '',
                      readTime: '4 min read',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F223D] text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Article
                </button>
              </div>

              {editingPost && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={editingPost.title}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          title: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        })
                      }
                      placeholder="Article Title"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingPost.category}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, category: e.target.value })
                      }
                      placeholder="Category"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <select
                      value={editingPost.status}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          status: e.target.value as 'draft' | 'published',
                        })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft (Admin Only)</option>
                    </select>
                    <input
                      type="date"
                      value={editingPost.publishedDate}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, publishedDate: e.target.value })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <select
                      value={editingPost.imageUrl}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, imageUrl: e.target.value })
                      }
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      {imageOptions.map((img) => (
                        <option key={img.id} value={img.url}>
                          {img.title}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={editingPost.excerpt}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, excerpt: e.target.value })
                      }
                      placeholder="Article Excerpt"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={6}
                      value={editingPost.content}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, content: e.target.value })
                      }
                      placeholder="Article Body Content"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingPost.seoTitle}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, seoTitle: e.target.value })
                      }
                      placeholder="SEO Meta Title"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingPost.slug}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, slug: e.target.value })
                      }
                      placeholder="URL Slug"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="px-4 py-2 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingPost.title.trim()) return;
                        await savePost(editingPost);
                        setEditingPost(null);
                        setStatusBanner({ type: 'ok', text: 'Blog article saved.' });
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F223D] text-white"
                    >
                      Save Article
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {posts.map((post) => (
                  <div key={post.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0F223D]">{post.title}</p>
                      <p className="text-xs text-slate-500">
                        {post.category} · {post.publishedDate} ·{' '}
                        <span className="font-semibold uppercase">{post.status}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingPost(post)}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePost(post.id)}
                        aria-label={`Delete ${post.title}`}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: Testimonials */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Client Testimonials ({testimonials.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingTestimonial({
                      id: `test-${Date.now()}`,
                      clientName: '',
                      role: '',
                      organization: '',
                      projectType: 'Commercial Construction',
                      quote: '',
                      outcomeMetric: '',
                      featured: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F223D] text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Testimonial
                </button>
              </div>

              {editingTestimonial && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={editingTestimonial.clientName}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          clientName: e.target.value,
                        })
                      }
                      placeholder="Client Name"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingTestimonial.role}
                      onChange={(e) =>
                        setEditingTestimonial({ ...editingTestimonial, role: e.target.value })
                      }
                      placeholder="Role / Title"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingTestimonial.organization}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          organization: e.target.value,
                        })
                      }
                      placeholder="Organization"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={editingTestimonial.outcomeMetric}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          outcomeMetric: e.target.value,
                        })
                      }
                      placeholder="Outcome Metric (e.g. Delivered 14 days early)"
                      className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      value={editingTestimonial.quote}
                      onChange={(e) =>
                        setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })
                      }
                      placeholder="Client Quote"
                      className="md:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTestimonial(null)}
                      className="px-4 py-2 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingTestimonial.clientName.trim()) return;
                        await saveTestimonial(editingTestimonial);
                        setEditingTestimonial(null);
                        setStatusBanner({ type: 'ok', text: 'Testimonial saved.' });
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0F223D] text-white"
                    >
                      Save Testimonial
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0F223D]">
                        {t.clientName} · {t.organization}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-1">{t.quote}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTestimonial(t)}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTestimonial(t.id)}
                        aria-label={`Delete ${t.clientName}`}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: SEO & Contact */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#0F223D]">
                    SEO Titles & Meta Descriptions
                  </h2>
                  <div className="flex items-center gap-3 text-xs font-mono-tabular">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F223D] hover:underline"
                    >
                      /sitemap.xml
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0F223D] hover:underline"
                    >
                      /robots.txt
                    </a>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Home Title
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.homeTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, homeTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Home Meta Description
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.homeDescription}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, homeDescription: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Projects Title
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.projectsTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, projectsTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Services Title
                    </label>
                    <input
                      type="text"
                      value={draftConfig.seo.servicesTitle}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, servicesTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#0F223D]">
                  Contact Information & Social Links
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="email"
                    value={draftConfig.contact.email}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, email: e.target.value },
                      }))
                    }
                    placeholder="Contact Email"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={draftConfig.contact.phone}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, phone: e.target.value },
                      }))
                    }
                    placeholder="Phone"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={draftConfig.contact.address}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, address: e.target.value },
                      }))
                    }
                    placeholder="Office Address"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={draftConfig.contact.officeHours}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, officeHours: e.target.value },
                      }))
                    }
                    placeholder="Office Hours"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="url"
                    value={draftConfig.contact.socialLinks.whatsapp}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          socialLinks: {
                            ...prev.contact.socialLinks,
                            whatsapp: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="WhatsApp URL"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="url"
                    value={draftConfig.contact.socialLinks.linkedin}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          socialLinks: {
                            ...prev.contact.socialLinks,
                            linkedin: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="LinkedIn URL"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="url"
                    value={draftConfig.contact.socialLinks.instagram}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          socialLinks: {
                            ...prev.contact.socialLinks,
                            instagram: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Instagram URL"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="url"
                    value={draftConfig.contact.socialLinks.facebook}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          socialLinks: {
                            ...prev.contact.socialLinks,
                            facebook: e.target.value,
                          },
                        },
                      }))
                    }
                    placeholder="Facebook URL"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: Customer Enquiries */}
          {activeTab === 'enquiries' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0F223D]">Customer Enquiries</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Quote requests submitted on the Contact page are restricted to verified administrators.
                  </p>
                </div>
              </div>
              {enquiries.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  {isAuthorizedAdmin
                    ? 'No customer enquiries submitted yet.'
                    : 'Sign in with an authorized Google Admin account to view live customer enquiries from Firestore.'}
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {enquiries.map((enq) => (
                    <div key={enq.id} className="p-6 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-[#0F223D]">
                            {enq.name} {enq.company ? `· ${enq.company}` : ''}
                          </p>
                          <p className="text-xs text-slate-600 font-mono-tabular">
                            {enq.email} {enq.phone ? `· ${enq.phone}` : ''}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {enq.serviceType} · Budget: {enq.projectBudget}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              updateEnquiryStatus(
                                enq.id,
                                e.target.value as typeof enq.status
                              )
                            }
                            aria-label={`Status for ${enq.name}`}
                            className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="quoted">Quoted</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteEnquiry(enq.id)}
                            aria-label={`Delete enquiry from ${enq.name}`}
                            className="p-2 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                        {enq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
