import {
  BlogPost,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from '../types/cms';
import { sanitizeSvg } from './svgLayers';
import { buildZipBlob } from './zipBuilder';

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function resolveImageAsDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

async function buildExportParts(params: {
  siteConfig: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
  isChromeExtension?: boolean;
}): Promise<{ htmlBody: string; css: string; js: string; headMeta: string }> {
  const { siteConfig, services, projects, posts, testimonials, isChromeExtension } = params;

  const uniqueUrls = new Set<string>();
  if (siteConfig.hero.bannerImageUrl) uniqueUrls.add(siteConfig.hero.bannerImageUrl);
  if (siteConfig.about.bannerImageUrl) uniqueUrls.add(siteConfig.about.bannerImageUrl);
  services.forEach((s) => s.imageUrl && uniqueUrls.add(s.imageUrl));
  projects.forEach((p) => p.imageUrl && uniqueUrls.add(p.imageUrl));
  posts.forEach((p) => p.imageUrl && uniqueUrls.add(p.imageUrl));

  const urlMap = new Map<string, string>();
  await Promise.all(
    Array.from(uniqueUrls).map(async (u) => {
      urlMap.set(u, await resolveImageAsDataUrl(u));
    })
  );

  const imgSrc = (u: string) => escapeHtml(urlMap.get(u) || u);
  const publishedPosts = posts.filter((p) => p.status === 'published');
  const logoHtml = siteConfig.logoSvg
    ? `<span class="logo-svg">${sanitizeSvg(siteConfig.logoSvg)}</span>`
    : `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="4" fill="${escapeHtml(
        siteConfig.theme.primaryNavy
      )}"/><path d="M7 21V11L14 6.5L21 11V21" stroke="${escapeHtml(
        siteConfig.theme.accentGold
      )}" stroke-width="2.2"/><path d="M11 21V14.5H17V21" stroke="#FFFFFF" stroke-width="1.8"/></svg>`;

  const safeDataPayload = JSON.stringify({
    projects: projects.map((p) => ({
      ...p,
      imageUrl: urlMap.get(p.imageUrl) || p.imageUrl,
    })),
    posts: publishedPosts.map((p) => ({
      ...p,
      imageUrl: urlMap.get(p.imageUrl) || p.imageUrl,
    })),
    contactEmail: siteConfig.contact.email,
    privacyTitle: siteConfig.footer.privacyPolicyTitle,
    privacyContent: siteConfig.footer.privacyPolicyContent,
  }).replace(/</g, '\\u003c');

  const headMeta = `
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(siteConfig.seo.homeTitle)}</title>
  <meta name="description" content="${escapeHtml(siteConfig.seo.homeDescription)}" />
  <meta property="og:title" content="${escapeHtml(siteConfig.seo.homeTitle)}" />
  <meta property="og:description" content="${escapeHtml(siteConfig.seo.homeDescription)}" />
  <meta property="og:type" content="website" />`;

  const css = `
    :root {
      --navy: ${escapeHtml(siteConfig.theme.primaryNavy)};
      --charcoal: ${escapeHtml(siteConfig.theme.charcoal)};
      --gold: ${escapeHtml(siteConfig.theme.accentGold)};
      --surface: ${escapeHtml(siteConfig.theme.surfaceTint)};
      --border: #E2E8F0;
      --muted: #475569;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: '${escapeHtml(siteConfig.theme.bodyFont)}', system-ui, -apple-system, sans-serif;
      color: var(--charcoal);
      background: #FFFFFF;
      line-height: 1.6;
      ${isChromeExtension ? 'min-width: 760px;' : ''}
    }
    h1, h2, h3, h4, .brand-text {
      font-family: '${escapeHtml(siteConfig.theme.displayFont)}', system-ui, -apple-system, sans-serif;
      line-height: 1.2;
    }
    .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
    header {
      position: sticky; top: 0; z-index: 40;
      background: rgba(255,255,255,0.96); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .nav-bar { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; align-items: center; gap: 10px; background: none; border: none; cursor: pointer; text-decoration: none; white-space: nowrap; }
    .brand-text { font-size: 18px; font-weight: 700; color: var(--navy); }
    .logo-svg svg { width: 30px; height: 30px; display: block; }
    nav.desktop-nav { display: flex; align-items: center; gap: 26px; }
    nav.desktop-nav button {
      background: none; border: none; cursor: pointer; font-size: 14px; font-weight: 500;
      color: var(--muted); padding: 4px 0; border-bottom: 2px solid transparent; white-space: nowrap;
    }
    nav.desktop-nav button.active { color: var(--navy); font-weight: 600; border-bottom-color: var(--gold); }
    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      background: var(--gold); color: var(--navy); border: none; border-radius: 8px;
      padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; white-space: nowrap;
    }
    .btn-secondary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      background: transparent; color: #FFFFFF; border: 1px solid rgba(255,255,255,0.3); border-radius: 8px;
      padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; white-space: nowrap;
    }
    .btn-outline {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      background: #FFFFFF; color: var(--navy); border: 1px solid var(--border); border-radius: 8px;
      padding: 8px 16px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .mobile-toggle { display: none; background: #fff; border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .mobile-menu { display: none; border-top: 1px solid var(--border); padding: 12px 24px; background: #fff; }
    .mobile-menu.open { display: flex; flex-direction: column; gap: 8px; }
    .mobile-menu button { text-align: left; background: none; border: none; padding: 8px 0; font-size: 14px; font-weight: 500; color: var(--navy); cursor: pointer; }
    section.hero { background: var(--navy); color: #fff; padding: 64px 0; }
    .hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: stretch; }
    .eyebrow { font-size: 12px; font-weight: 600; color: #FCD34D; margin-bottom: 14px; }
    .hero h1 { font-size: clamp(2rem, 4vw, 3.25rem); font-weight: 700; margin-bottom: 18px; }
    .hero p.sub { font-size: 17px; color: #E2E8F0; margin-bottom: 24px; }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .hero-img { border-radius: 12px; overflow: hidden; border: 1px solid rgba(255,255,255,0.18); min-height: 320px; }
    .hero-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .stats-strip {
      margin-top: 48px; padding-top: 36px; border-top: 1px solid rgba(255,255,255,0.16);
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px;
    }
    .stat-val { font-size: 32px; font-weight: 700; color: #fff; }
    .stat-unit { font-size: 12px; color: #FCD34D; margin-left: 6px; }
    .stat-label { font-size: 14px; font-weight: 600; color: #F1F5F9; margin-top: 4px; }
    .stat-ctx { font-size: 12px; color: #CBD5E1; margin-top: 2px; }
    .band { padding: 64px 0; border-bottom: 1px solid var(--border); }
    .band-tint { background: var(--surface); }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
    .card {
      background: #FFFFFF; border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .card-pad { padding: 24px; }
    .card-img { aspect-ratio: 4 / 3; overflow: hidden; background: #F1F5F9; }
    .card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .meta-line { font-size: 12px; color: #64748B; margin-bottom: 8px; }
    .page-view { display: none; }
    .page-view.active { display: block; }
    .filter-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
    .filter-btn {
      padding: 7px 14px; border-radius: 8px; border: 1px solid var(--border);
      background: #fff; font-size: 12px; font-weight: 600; color: var(--muted); cursor: pointer;
    }
    .filter-btn.active { background: var(--navy); color: #fff; border-color: var(--navy); }
    footer { background: var(--navy); color: #CBD5E1; padding: 56px 0 28px; }
    .footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.2fr; gap: 32px; padding-bottom: 36px; border-bottom: 1px solid rgba(255,255,255,0.12); }
    .footer h3 { color: #fff; font-size: 14px; margin-bottom: 14px; }
    .footer a, .footer button.link-btn { color: #CBD5E1; font-size: 13px; text-decoration: none; background: none; border: none; cursor: pointer; display: block; margin-bottom: 8px; text-align: left; }
    .footer a:hover, .footer button.link-btn:hover { color: #fff; }
    .footer-bottom { padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 12px; color: #94A3B8; }
    input, select, textarea {
      width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: 8px; font-size: 14px; font-family: inherit;
    }
    label { display: block; font-size: 12px; font-weight: 600; color: var(--navy); margin-bottom: 6px; }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 60;
      display: none; align-items: center; justify-content: center; padding: 20px; overflow-y: auto;
    }
    .modal-backdrop.open { display: flex; }
    .modal-box { background: #fff; border-radius: 12px; max-width: 720px; width: 100%; overflow: hidden; border: 1px solid var(--border); }
    @media (max-width: 960px) {
      .hero-grid, .grid-3, .grid-4, .footer-grid, .stats-strip { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 720px) {
      nav.desktop-nav, .header-cta { display: none; }
      .mobile-toggle { display: inline-block; }
      .hero-grid, .grid-3, .grid-2, .grid-4, .footer-grid, .stats-strip { grid-template-columns: 1fr; }
    }
  `;

  const htmlBody = `
  <header>
    <div class="container nav-bar">
      <button type="button" class="brand" data-route="/">
        ${logoHtml}
        <span class="brand-text">${escapeHtml(siteConfig.logoText)}</span>
      </button>
      <nav class="desktop-nav" aria-label="Primary Navigation">
        <button type="button" data-route="/about">About Us</button>
        <button type="button" data-route="/services">Services</button>
        <button type="button" data-route="/projects">Projects</button>
        <button type="button" data-route="/blog">Blog</button>
        <button type="button" data-route="/contact">Contact</button>
      </nav>
      <div style="display:flex;align-items:center;gap:10px;">
        <button type="button" class="btn-primary header-cta" data-route="/contact">${escapeHtml(
          siteConfig.hero.primaryCtaText
        )}</button>
        <button type="button" class="mobile-toggle" data-action="toggle-mobile">Menu</button>
      </div>
    </div>
    <div id="mobileMenu" class="mobile-menu">
      <button type="button" data-route="/">Home</button>
      <button type="button" data-route="/about">About Us</button>
      <button type="button" data-route="/services">Services</button>
      <button type="button" data-route="/projects">Projects</button>
      <button type="button" data-route="/blog">Blog</button>
      <button type="button" data-route="/contact">Request a Quote</button>
    </div>
  </header>

  <main>
    <div id="page-/" class="page-view active">
      <section class="hero">
        <div class="container">
          <div class="hero-grid">
            <div style="display:flex;flex-direction:column;justify-content:center;">
              <p class="eyebrow">${escapeHtml(siteConfig.hero.eyebrow)}</p>
              <h1>${escapeHtml(siteConfig.hero.headline)}</h1>
              <p class="sub">${escapeHtml(siteConfig.hero.subheadline)}</p>
              <div class="hero-actions">
                <button type="button" class="btn-primary" data-route="/contact">${escapeHtml(
                  siteConfig.hero.primaryCtaText
                )}</button>
                <button type="button" class="btn-secondary" data-route="/projects">${escapeHtml(
                  siteConfig.hero.secondaryCtaText
                )}</button>
              </div>
            </div>
            <div class="hero-img">
              <img src="${imgSrc(siteConfig.hero.bannerImageUrl)}" alt="${escapeHtml(
                siteConfig.hero.bannerImageAlt
              )}" />
            </div>
          </div>
          <div class="stats-strip">
            ${siteConfig.stats
              .slice(0, 4)
              .map(
                (st) => `<div>
              <div><span class="stat-val mono">${escapeHtml(st.value)}</span><span class="stat-unit">${escapeHtml(
                  st.unit
                )}</span></div>
              <div class="stat-label">${escapeHtml(st.label)}</div>
              <div class="stat-ctx">${escapeHtml(st.context)}</div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="band">
        <div class="container grid-2">
          <div>
            <p class="meta-line">01. Company Overview</p>
            <h2 style="font-size:28px;color:var(--navy);">${escapeHtml(siteConfig.intro.title)}</h2>
          </div>
          <div>
            <p style="color:#475569;margin-bottom:16px;">${escapeHtml(siteConfig.intro.description)}</p>
            <p style="color:var(--navy);font-weight:600;padding-top:14px;border-top:1px solid var(--border);">${escapeHtml(
              siteConfig.intro.highlightQuote
            )}</p>
          </div>
        </div>
      </section>

      <section class="band band-tint">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:end;margin-bottom:28px;gap:16px;flex-wrap:wrap;">
            <div>
              <p class="meta-line">02. Core Capabilities</p>
              <h2 style="font-size:28px;color:var(--navy);">Construction services engineered for predictable outcomes.</h2>
            </div>
            <button type="button" class="btn-outline" data-route="/services">View All Services</button>
          </div>
          <div class="grid-3">
            ${services
              .slice(0, 6)
              .map(
                (srv) => `<article class="card card-pad">
              <div>
                <p class="meta-line mono">${escapeHtml(srv.numberLabel)} · Core Discipline</p>
                <h3 style="font-size:19px;color:var(--navy);margin-bottom:10px;">${escapeHtml(srv.title)}</h3>
                <p style="font-size:14px;color:#475569;">${escapeHtml(srv.summary)}</p>
              </div>
              <div style="padding-top:16px;margin-top:16px;border-top:1px solid #F1F5F9;">
                <button type="button" class="btn-outline" data-route="/services">Scope & Deliverables</button>
              </div>
            </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="band">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:end;margin-bottom:28px;gap:16px;flex-wrap:wrap;">
            <div>
              <p class="meta-line">03. Selected Portfolio</p>
              <h2 style="font-size:28px;color:var(--navy);">Featured builds & developments.</h2>
            </div>
            <button type="button" class="btn-outline" data-route="/projects">View Full Portfolio</button>
          </div>
          <div class="grid-3">
            ${projects
              .slice(0, 3)
              .map(
                (p) => `<article class="card">
              <div class="card-img"><img src="${imgSrc(p.imageUrl)}" alt="${escapeHtml(p.imageAlt)}" /></div>
              <div class="card-pad">
                <p class="meta-line">${escapeHtml(p.category)} · ${escapeHtml(p.status)} · ${escapeHtml(
                  p.location
                )}</p>
                <h3 style="font-size:18px;color:var(--navy);margin-bottom:8px;">${escapeHtml(p.title)}</h3>
                <p style="font-size:14px;color:#475569;margin-bottom:14px;">${escapeHtml(p.summary)}</p>
                <button type="button" class="btn-outline" data-open-project="${escapeHtml(
                  p.id
                )}">Project Details</button>
              </div>
            </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="band band-tint">
        <div class="container">
          <p class="meta-line">04. Client Outcomes</p>
          <h2 style="font-size:28px;color:var(--navy);margin-bottom:24px;">Verified partner feedback.</h2>
          <div class="grid-3">
            ${testimonials
              .slice(0, 3)
              .map(
                (t) => `<blockquote class="card card-pad">
              <div>
                <p class="meta-line">${escapeHtml(t.projectType)}</p>
                <p style="font-size:14px;color:#334155;">“${escapeHtml(t.quote)}”</p>
              </div>
              <div style="margin-top:16px;padding-top:12px;border-top:1px solid #F1F5F9;">
                <strong style="font-size:14px;color:var(--navy);display:block;">${escapeHtml(
                  t.clientName
                )}</strong>
                <span style="font-size:12px;color:#64748B;">${escapeHtml(t.role)} · ${escapeHtml(
                  t.organization
                )}</span>
              </div>
            </blockquote>`
              )
              .join('')}
          </div>
        </div>
      </section>
    </div>

    <div id="page-/about" class="page-view">
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <p class="eyebrow">${escapeHtml(siteConfig.about.subtitle)}</p>
            <h1 style="font-size:36px;">${escapeHtml(siteConfig.about.title)}</h1>
            <p class="sub">${escapeHtml(siteConfig.about.profileText)}</p>
          </div>
          <div class="hero-img">
            <img src="${imgSrc(siteConfig.about.bannerImageUrl)}" alt="${escapeHtml(
              siteConfig.about.bannerImageAlt
            )}" />
          </div>
        </div>
      </section>
      <section class="band">
        <div class="container grid-2">
          <div class="card card-pad">
            <p class="meta-line mono">01. Mission</p>
            <h2 style="color:var(--navy);margin-bottom:10px;">How We Deliver</h2>
            <p style="color:#475569;">${escapeHtml(siteConfig.about.mission)}</p>
          </div>
          <div class="card card-pad">
            <p class="meta-line mono">02. Vision</p>
            <h2 style="color:var(--navy);margin-bottom:10px;">Where We Lead</h2>
            <p style="color:#475569;">${escapeHtml(siteConfig.about.vision)}</p>
          </div>
        </div>
      </section>
      <section class="band band-tint">
        <div class="container">
          <h2 style="color:var(--navy);margin-bottom:24px;">Leadership & Engineering Team</h2>
          <div class="grid-4">
            ${siteConfig.about.team
              .map(
                (m) => `<div class="card card-pad">
              <div>
                <h3 style="font-size:16px;color:var(--navy);">${escapeHtml(m.name)}</h3>
                <p style="font-size:12px;color:#B45309;font-weight:600;margin:4px 0 10px;">${escapeHtml(
                  m.role
                )}</p>
                <p style="font-size:13px;color:#475569;">${escapeHtml(m.bio)}</p>
              </div>
              <p class="meta-line mono" style="margin-top:14px;padding-top:10px;border-top:1px solid #F1F5F9;">${escapeHtml(
                m.experience
              )}</p>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </section>
    </div>

    <div id="page-/services" class="page-view">
      <section class="hero">
        <div class="container">
          <p class="eyebrow">Capabilities & Delivery Disciplines</p>
          <h1 style="font-size:36px;">Construction Services</h1>
          <p class="sub">${escapeHtml(siteConfig.pagesContent.servicesIntro)}</p>
        </div>
      </section>
      <section class="band">
        <div class="container" style="display:flex;flex-direction:column;gap:28px;">
          ${services
            .map(
              (srv) => `<article class="card">
            <div class="grid-2" style="gap:0;">
              <div class="card-img" style="aspect-ratio:auto;min-height:240px;">
                <img src="${imgSrc(srv.imageUrl)}" alt="${escapeHtml(srv.imageAlt)}" />
              </div>
              <div class="card-pad">
                <p class="meta-line mono">${escapeHtml(srv.numberLabel)} · Service Scope</p>
                <h2 style="font-size:24px;color:var(--navy);margin-bottom:10px;">${escapeHtml(srv.title)}</h2>
                <p style="font-size:14px;color:#334155;font-weight:600;margin-bottom:8px;">${escapeHtml(
                  srv.summary
                )}</p>
                <p style="font-size:14px;color:#475569;margin-bottom:16px;">${escapeHtml(
                  srv.description
                )}</p>
                <ul style="padding-left:18px;font-size:13px;color:#334155;margin-bottom:18px;">
                  ${srv.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
                </ul>
                <button type="button" class="btn-primary" data-route="/contact">Request Quote</button>
              </div>
            </div>
          </article>`
            )
            .join('')}
        </div>
      </section>
    </div>

    <div id="page-/projects" class="page-view">
      <section class="hero">
        <div class="container">
          <p class="eyebrow">Project Portfolio</p>
          <h1 style="font-size:36px;">Ongoing & Completed Builds</h1>
          <p class="sub">${escapeHtml(siteConfig.pagesContent.projectsIntro)}</p>
        </div>
      </section>
      <section class="band band-tint">
        <div class="container">
          <div class="filter-row" id="projectStatusFilters">
            <button type="button" class="filter-btn active" data-filter-status="All">All</button>
            <button type="button" class="filter-btn" data-filter-status="Ongoing">Ongoing</button>
            <button type="button" class="filter-btn" data-filter-status="Completed">Completed</button>
          </div>
          <div id="projectsGrid" class="grid-3"></div>
        </div>
      </section>
    </div>

    <div id="page-/blog" class="page-view">
      <section class="hero">
        <div class="container">
          <p class="eyebrow">Engineering Journal & Insights</p>
          <h1 style="font-size:36px;">Construction Industry Perspectives</h1>
          <p class="sub">${escapeHtml(siteConfig.pagesContent.blogIntro)}</p>
        </div>
      </section>
      <section class="band band-tint">
        <div class="container">
          <div id="blogGrid" class="grid-3"></div>
        </div>
      </section>
    </div>

    <div id="page-/contact" class="page-view">
      <section class="hero">
        <div class="container">
          <p class="eyebrow">Contact & Pre-Construction Enquiries</p>
          <h1 style="font-size:36px;">Request a Project Quote</h1>
          <p class="sub">${escapeHtml(siteConfig.pagesContent.contactIntro)}</p>
        </div>
      </section>
      <section class="band band-tint">
        <div class="container grid-2" style="align-items:start;">
          <div class="card card-pad">
            <h2 style="color:var(--navy);margin-bottom:14px;">Enquiry Form</h2>
            <form id="staticContactForm" style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label for="fName">Full Name *</label>
                <input id="fName" required placeholder="Jordan Patel" />
              </div>
              <div>
                <label for="fEmail">Work Email *</label>
                <input id="fEmail" type="email" required placeholder="jordan@company.com" />
              </div>
              <div>
                <label for="fService">Service Required</label>
                <select id="fService">
                  ${services.map((s) => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.title)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="fMsg">Project Scope *</label>
                <textarea id="fMsg" rows="4" required placeholder="Describe site location, scope, and timeline..."></textarea>
              </div>
              <button type="submit" class="btn-primary">Send Enquiry via Email Client</button>
              <p id="formNotice" style="font-size:12px;color:#0F766E;display:none;"></p>
            </form>
          </div>
          <div class="card card-pad" style="gap:14px;">
            <h2 style="color:var(--navy);">Office Details</h2>
            <p style="font-size:14px;"><strong>Address:</strong> ${escapeHtml(siteConfig.contact.address)}</p>
            <p style="font-size:14px;"><strong>Phone:</strong> <span class="mono">${escapeHtml(siteConfig.contact.phone)}</span></p>
            <p style="font-size:14px;"><strong>Email:</strong> ${escapeHtml(siteConfig.contact.email)}</p>
            <p style="font-size:14px;"><strong>Hours:</strong> ${escapeHtml(siteConfig.contact.officeHours)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
              <a class="btn-primary" href="${escapeHtml(siteConfig.contact.socialLinks.whatsapp)}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              <a class="btn-outline" href="https://maps.google.com/?q=${encodeURIComponent(
                siteConfig.contact.address
              )}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3>${escapeHtml(siteConfig.brandName)}</h3>
          <p style="font-size:13px;color:#CBD5E1;">${escapeHtml(siteConfig.footer.companySummary)}</p>
        </div>
        <div>
          <h3>Quick Links</h3>
          <button type="button" class="link-btn" data-route="/">Home</button>
          <button type="button" class="link-btn" data-route="/about">About Us</button>
          <button type="button" class="link-btn" data-route="/services">Services</button>
          <button type="button" class="link-btn" data-route="/projects">Projects</button>
          <button type="button" class="link-btn" data-route="/blog">Blog</button>
          <button type="button" class="link-btn" data-route="/contact">Contact Us</button>
        </div>
        <div>
          <h3>Services</h3>
          ${services.slice(0, 6).map((s) => `<button type="button" class="link-btn" data-route="/services">${escapeHtml(s.title)}</button>`).join('')}
        </div>
        <div>
          <h3>Connect</h3>
          <a href="${escapeHtml(siteConfig.contact.socialLinks.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="${escapeHtml(siteConfig.contact.socialLinks.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="${escapeHtml(siteConfig.contact.socialLinks.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a>
          <a href="${escapeHtml(siteConfig.contact.socialLinks.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>${escapeHtml(siteConfig.footer.copyrightText)}</span>
        <button type="button" class="link-btn" style="display:inline;margin:0;" data-action="open-privacy">Privacy Policy</button>
      </div>
    </div>
  </footer>

  <div id="sharedModal" class="modal-backdrop">
    <div class="modal-box">
      <div id="modalBody" class="card-pad"></div>
    </div>
  </div>`;

  const js = `
const DATA = ${safeDataPayload};
let currentStatusFilter = 'All';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function navigate(route) {
  document.querySelectorAll('.page-view').forEach(function (el) {
    el.classList.remove('active');
  });
  var target = document.getElementById('page-' + route) || document.getElementById('page-/');
  if (target) target.classList.add('active');
  document.querySelectorAll('nav.desktop-nav button').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-route') === route);
  });
  var mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) mobileMenu.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderProjects() {
  var grid = document.getElementById('projectsGrid');
  if (!grid) return;
  var items = DATA.projects.filter(function (p) {
    return currentStatusFilter === 'All' || p.status === currentStatusFilter;
  });
  grid.innerHTML = items
    .map(function (p) {
      return (
        '<article class="card">' +
        '<div class="card-img"><img src="' + esc(p.imageUrl) + '" alt="' + esc(p.imageAlt) + '" /></div>' +
        '<div class="card-pad">' +
        '<p class="meta-line">' + esc(p.category) + ' · ' + esc(p.status) + ' · ' + esc(p.location) + '</p>' +
        '<h3 style="font-size:18px;color:var(--navy);margin-bottom:8px;">' + esc(p.title) + '</h3>' +
        '<p style="font-size:14px;color:#475569;margin-bottom:14px;">' + esc(p.summary) + '</p>' +
        '<button type="button" class="btn-outline" data-open-project="' + esc(p.id) + '">Inspect Case Study</button>' +
        '</div></article>'
      );
    })
    .join('');
}

function renderBlog() {
  var grid = document.getElementById('blogGrid');
  if (!grid) return;
  grid.innerHTML = DATA.posts
    .map(function (post) {
      return (
        '<article class="card">' +
        '<div class="card-img"><img src="' + esc(post.imageUrl) + '" alt="' + esc(post.imageAlt) + '" /></div>' +
        '<div class="card-pad">' +
        '<p class="meta-line">' + esc(post.category) + ' · ' + esc(post.publishedDate) + ' · ' + esc(post.readTime) + '</p>' +
        '<h3 style="font-size:18px;color:var(--navy);margin-bottom:8px;">' + esc(post.title) + '</h3>' +
        '<p style="font-size:14px;color:#475569;margin-bottom:14px;">' + esc(post.excerpt) + '</p>' +
        '<button type="button" class="btn-outline" data-open-post="' + esc(post.id) + '">Read Article</button>' +
        '</div></article>'
      );
    })
    .join('');
}

function closeModal() {
  var modal = document.getElementById('sharedModal');
  if (modal) modal.classList.remove('open');
}

function openProject(id) {
  var p = DATA.projects.find(function (x) { return x.id === id; });
  if (!p) return;
  document.getElementById('modalBody').innerHTML =
    '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.imageAlt) + '" style="width:100%;max-height:260px;object-fit:cover;border-radius:8px;margin-bottom:16px;" />' +
    '<p class="meta-line">' + esc(p.category) + ' · ' + esc(p.status) + ' · ' + esc(p.areaSqFt) + '</p>' +
    '<h2 style="color:var(--navy);margin-bottom:10px;">' + esc(p.title) + '</h2>' +
    '<p style="font-size:14px;color:#334155;margin-bottom:14px;white-space:pre-line;">' + esc(p.description) + '</p>' +
    '<p class="meta-line mono">' + esc(p.metrics) + '</p>' +
    '<div style="margin-top:16px;display:flex;justify-content:flex-end;gap:10px;">' +
    '<button type="button" class="btn-outline" data-action="close-modal">Close</button>' +
    '<button type="button" class="btn-primary" data-action="modal-quote">Request Similar Quote</button>' +
    '</div>';
  document.getElementById('sharedModal').classList.add('open');
}

function openPost(id) {
  var post = DATA.posts.find(function (x) { return x.id === id; });
  if (!post) return;
  document.getElementById('modalBody').innerHTML =
    '<img src="' + esc(post.imageUrl) + '" alt="' + esc(post.imageAlt) + '" style="width:100%;max-height:240px;object-fit:cover;border-radius:8px;margin-bottom:16px;" />' +
    '<p class="meta-line">' + esc(post.category) + ' · ' + esc(post.publishedDate) + ' · ' + esc(post.readTime) + '</p>' +
    '<h2 style="color:var(--navy);margin-bottom:10px;">' + esc(post.title) + '</h2>' +
    '<p class="meta-line">By ' + esc(post.authorName) + ' · ' + esc(post.authorRole) + '</p>' +
    '<div style="font-size:15px;color:#334155;white-space:pre-line;margin:16px 0;">' + esc(post.content) + '</div>' +
    '<div style="display:flex;justify-content:flex-end;">' +
    '<button type="button" class="btn-outline" data-action="close-modal">Close</button>' +
    '</div>';
  document.getElementById('sharedModal').classList.add('open');
}

function openPrivacy() {
  document.getElementById('modalBody').innerHTML =
    '<h2 style="color:var(--navy);margin-bottom:10px;">' + esc(DATA.privacyTitle) + '</h2>' +
    '<p style="font-size:14px;color:#475569;margin-bottom:16px;">' + esc(DATA.privacyContent) + '</p>' +
    '<div style="display:flex;justify-content:flex-end;">' +
    '<button type="button" class="btn-outline" data-action="close-modal">Close</button>' +
    '</div>';
  document.getElementById('sharedModal').classList.add('open');
}

document.addEventListener('click', function (e) {
  var target = e.target;
  if (!(target instanceof Element)) return;

  if (target.id === 'sharedModal') {
    closeModal();
    return;
  }

  var routeBtn = target.closest('[data-route]');
  if (routeBtn) {
    navigate(routeBtn.getAttribute('data-route'));
    return;
  }

  var projBtn = target.closest('[data-open-project]');
  if (projBtn) {
    openProject(projBtn.getAttribute('data-open-project'));
    return;
  }

  var postBtn = target.closest('[data-open-post]');
  if (postBtn) {
    openPost(postBtn.getAttribute('data-open-post'));
    return;
  }

  var filterBtn = target.closest('[data-filter-status]');
  if (filterBtn) {
    currentStatusFilter = filterBtn.getAttribute('data-filter-status') || 'All';
    document.querySelectorAll('#projectStatusFilters .filter-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    filterBtn.classList.add('active');
    renderProjects();
    return;
  }

  var actionBtn = target.closest('[data-action]');
  if (actionBtn) {
    var act = actionBtn.getAttribute('data-action');
    if (act === 'toggle-mobile') {
      document.getElementById('mobileMenu').classList.toggle('open');
    } else if (act === 'open-privacy') {
      openPrivacy();
    } else if (act === 'close-modal') {
      closeModal();
    } else if (act === 'modal-quote') {
      closeModal();
      navigate('/contact');
    }
  }
});

var form = document.getElementById('staticContactForm');
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('fName').value.trim();
    var email = document.getElementById('fEmail').value.trim();
    var service = document.getElementById('fService').value;
    var msg = document.getElementById('fMsg').value.trim();
    var subject = encodeURIComponent('Project Quote Request: ' + service + ' (' + name + ')');
    var body = encodeURIComponent('Name: ' + name + '\\nEmail: ' + email + '\\nService: ' + service + '\\n\\nScope:\\n' + msg);
    window.location.href = 'mailto:' + DATA.contactEmail + '?subject=' + subject + '&body=' + body;
    var notice = document.getElementById('formNotice');
    notice.textContent = 'Opening your email client to send your quote request to ' + DATA.contactEmail;
    notice.style.display = 'block';
  });
}

renderProjects();
renderBlog();
`;

  return { htmlBody, css, js, headMeta };
}

export async function generateStaticHtmlExport(params: {
  siteConfig: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
}): Promise<string> {
  const { htmlBody, css, js, headMeta } = await buildExportParts(params);
  return `<!doctype html>
<html lang="en">
<head>
${headMeta}
  <style>${css}</style>
</head>
<body>
${htmlBody}
  <script>${js}</script>
</body>
</html>`;
}

export async function generateChromeExtensionZip(params: {
  siteConfig: SiteConfig;
  services: ServiceItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
}): Promise<Blob> {
  const { htmlBody, css, js, headMeta } = await buildExportParts({
    ...params,
    isChromeExtension: true,
  });

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: params.siteConfig.brandName || 'S.K. Construction',
      version: '1.0.0',
      description:
        params.siteConfig.tagline ||
        'S.K. Construction — Construction Management, General Contracting & Property Development',
      action: {
        default_popup: 'index.html',
        default_title: params.siteConfig.brandName || 'S.K. Construction',
      },
    },
    null,
    2
  );

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
${headMeta}
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
${htmlBody}
  <script src="app.js" defer></script>
</body>
</html>`;

  return buildZipBlob([
    { name: 'manifest.json', content: manifestJson },
    { name: 'index.html', content: indexHtml },
    { name: 'styles.css', content: css },
    { name: 'app.js', content: js },
  ]);
}

export function triggerHtmlDownload(htmlContent: string, filename = 'sk-construction.html') {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function triggerZipDownload(zipBlob: Blob, filename = 'sk-construction-chrome-extension.zip') {
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
