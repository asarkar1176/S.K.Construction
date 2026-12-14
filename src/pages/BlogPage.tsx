import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { BlogPost, PageRoute } from '../types/cms';
import { ResilientImage } from '../components/ResilientImage';

interface BlogPageProps {
  onNavigate: (route: PageRoute) => void;
  selectedPost: BlogPost | null;
  onSelectPost: (post: BlogPost | null) => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({
  onNavigate,
  selectedPost,
  onSelectPost,
}) => {
  const { siteConfig, posts } = useCms();
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedPosts.map((p) => p.category)));
    return ['All', ...unique];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((p) => {
      const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [publishedPosts, categoryFilter, searchQuery]);

  // Individual Article Reader View
  if (selectedPost) {
    return (
      <article className="bg-white py-12 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => onSelectPost(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F223D] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Articles
          </button>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-[#0F223D]">{selectedPost.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={selectedPost.publishedDate} className="font-mono-tabular">
                {selectedPost.publishedDate}
              </time>
              <span aria-hidden="true">·</span>
              <span>{selectedPost.readTime}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F223D] tracking-tight">
              {selectedPost.title}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">{selectedPost.excerpt}</p>
            <div className="pt-2 text-xs text-slate-600">
              Written by <strong className="text-[#0F223D]">{selectedPost.authorName}</strong> ·{' '}
              {selectedPost.authorRole}
            </div>
          </header>

          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <ResilientImage
              src={selectedPost.imageUrl}
              alt={selectedPost.imageAlt}
              className="w-full h-full object-cover"
              fallbackTitle={selectedPost.title}
            />
          </div>

          <div className="prose max-w-none text-slate-700 leading-relaxed space-y-5 text-base whitespace-pre-line">
            {selectedPost.content}
          </div>

          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#0F223D]">
                Have questions about a similar project scope?
              </p>
              <p className="text-xs text-slate-600">
                Consult directly with our pre-construction & engineering team.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0"
              style={{ backgroundColor: siteConfig.theme.accentGold, color: '#0F223D' }}
            >
              Request Consultation
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold text-amber-300 tracking-wide">
            Engineering Journal & Insights
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Construction Management & Industry Perspectives
          </h1>
          <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
            {siteConfig.pagesContent.blogIntro}
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-white border-b border-slate-200 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-[#0F223D] text-white border-[#0F223D]'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-[#0F223D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
            />
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="bg-slate-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-base font-semibold text-[#0F223D]">
                No published articles match your filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={post.imageUrl}
                      alt={post.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      fallbackTitle={post.title}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={post.publishedDate} className="font-mono-tabular">
                          {post.publishedDate}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h2 className="text-lg font-bold text-[#0F223D]">{post.title}</h2>
                      <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 truncate">{post.authorName}</span>
                      <button
                        type="button"
                        onClick={() => onSelectPost(post)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F223D] hover:underline whitespace-nowrap shrink-0"
                      >
                        Read Article
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
