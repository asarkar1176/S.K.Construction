import {
  BlogPost,
  MediaAsset,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from '../types/cms';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'S.K. Construction',
  logoText: 'S.K. Construction',
  logoSvg: '',
  tagline: 'Precision Construction Management, General Contracting & Property Development',
  theme: {
    primaryNavy: '#0F223D',
    charcoal: '#1E242B',
    accentGold: '#D99B1E',
    surfaceTint: '#F8FAFC',
    displayFont: 'Outfit',
    bodyFont: 'DM Sans',
    layoutDensity: 'standard',
  },
  hero: {
    eyebrow: 'Construction Management · General Contracting · Property Development',
    headline: 'Engineered structures built on schedule, budget, and structural integrity.',
    subheadline:
      'S.K. Construction partners with commercial developers, institutional owners, and private clients to deliver complex builds from feasibility and pre-construction through turnkey commissioning.',
    primaryCtaText: 'Request a Quote',
    primaryCtaTarget: '/contact',
    secondaryCtaText: 'Explore Projects',
    secondaryCtaTarget: '/projects',
    bannerImageUrl: '/src/assets/images/hero_construction_skyline_1797211633470.jpg',
    bannerImageAlt: 'Commercial steel and glass tower under construction at dusk by S.K. Construction',
  },
  intro: {
    title: 'Single-source accountability across every phase of delivery.',
    description:
      'From early structural feasibility and cost planning to site supervision and final handover, our multidisciplinary engineering and contracting teams eliminate friction between design intent and field execution.',
    highlightQuote:
      'Every milestone is governed by transparent cost reporting, rigorous site safety protocols, and disciplined trade coordination.',
  },
  about: {
    title: 'Built on disciplined engineering and transparent project stewardship.',
    subtitle: 'Who We Are',
    profileText:
      'S.K. Construction is a full-service construction management, general contracting, and property development firm serving commercial, residential, and mixed-use clients. Our engineers, site superintendents, and cost estimators work as an integrated extension of each client’s team—protecting capital schedules while upholding durable craftsmanship.',
    mission:
      'To deliver commercial, residential, and mixed-use developments with predictable cost control, proactive site safety, and resilient structural quality.',
    vision:
      'To set a regional benchmark for accountable construction management where architects, owners, and skilled trades collaborate without schedule surprises.',
    values: [
      {
        title: 'Structural Accountability',
        description:
          'We verify structural tolerances, MEP coordination, and material specifications on site rather than leaving quality to post-completion punch lists.',
      },
      {
        title: 'Transparent Cost Control',
        description:
          'Open-book trade bidding, clear scope schedules, and weekly budget variance tracking keep owners informed at every draw cycle.',
      },
      {
        title: 'Zero-Compromise Site Safety',
        description:
          'Daily toolbox briefings, documented fall-protection audits, and strict subcontractor compliance protect every worker on every shift.',
      },
      {
        title: 'Schedule Discipline',
        description:
          'Critical-path lookahead scheduling and early long-lead procurement prevent supply bottlenecks from delaying handover.',
      },
    ],
    experienceYears: '18+ Years',
    bannerImageUrl: '/src/assets/images/about_engineering_team_1797211636248.jpg',
    bannerImageAlt: 'S.K. Construction engineering and project management team reviewing structural blueprints',
    team: [
      {
        id: 'tm-1',
        name: 'Sanjay Kulkarni',
        role: 'Managing Principal',
        specialty: 'Property Development & Executive Oversight',
        experience: '22 Years Field & Executive Leadership',
        bio: 'Leads feasibility, joint-venture structuring, and senior client governance across commercial and mixed-use developments.',
      },
      {
        id: 'tm-2',
        name: 'Elena Rostova, PE',
        role: 'Director of Construction Management',
        specialty: 'Structural Systems & High-Rise Delivery',
        experience: '16 Years Structural & CM Delivery',
        bio: 'Oversees pre-construction value engineering, BIM clash detection, and critical-path schedule controls.',
      },
      {
        id: 'tm-3',
        name: 'Marcus Vance',
        role: 'General Superintendent',
        specialty: 'Field Operations & Trade Coordination',
        experience: '19 Years Site Supervision',
        bio: 'Directs daily site logistics, safety compliance, quality inspections, and commissioning across active builds.',
      },
      {
        id: 'tm-4',
        name: 'Priya Nair',
        role: 'Head of Pre-Construction & Estimating',
        specialty: 'Cost Modeling & Procurement',
        experience: '14 Years Quantity Surveying',
        bio: 'Manages bid leveling, supply-chain procurement, and GMP contract structuring for private and institutional owners.',
      },
    ],
  },
  stats: [
    {
      id: 'st-1',
      label: 'Completed Floor Area',
      value: '2.4M',
      unit: 'Sq. Ft.',
      context: 'Commercial, residential & mixed-use space delivered',
    },
    {
      id: 'st-2',
      label: 'On-Schedule Handover',
      value: '96%',
      unit: 'Rate',
      context: 'Projects delivered within agreed baseline schedule',
    },
    {
      id: 'st-3',
      label: 'Active & Completed Builds',
      value: '64',
      unit: 'Projects',
      context: 'Across ground-up, fit-out, and adaptive reuse scopes',
    },
    {
      id: 'st-4',
      label: 'Safety Observation Record',
      value: '18+',
      unit: 'Years',
      context: 'Continuous field operations & safety stewardship',
    },
  ],
  navigation: [
    { id: 'nav-home', label: 'Home', slug: '/', visible: true },
    { id: 'nav-about', label: 'About Us', slug: '/about', visible: true },
    { id: 'nav-services', label: 'Services', slug: '/services', visible: true },
    { id: 'nav-projects', label: 'Projects', slug: '/projects', visible: true },
    { id: 'nav-blog', label: 'Blog', slug: '/blog', visible: true },
    { id: 'nav-contact', label: 'Contact', slug: '/contact', visible: true },
  ],
  footer: {
    companySummary:
      'S.K. Construction delivers integrated construction management, general contracting, and turnkey property development for commercial, residential, and adaptive reuse projects.',
    copyrightText: '© 2026 S.K. Construction. All rights reserved.',
    privacyPolicyTitle: 'Privacy Policy & Data Handling',
    privacyPolicyContent:
      'S.K. Construction collects contact and project enquiry details solely to respond to quote requests, prepare feasibility estimates, and coordinate site consultations. Submitted enquiry information is restricted to authorized project administrators and is never sold or shared with third-party data brokers.',
    quickLinks: [
      { label: 'Home', slug: '/' },
      { label: 'About Us', slug: '/about' },
      { label: 'Services', slug: '/services' },
      { label: 'Projects', slug: '/projects' },
      { label: 'Blog', slug: '/blog' },
      { label: 'Contact Us', slug: '/contact' },
    ],
  },
  contact: {
    email: 'projects@skconstruction-group.example',
    phone: '+1 (555) 284-9100',
    whatsappNumber: '+15552849100',
    address: '450 Meridian Plaza, Suite 600, Industrial & Financial District',
    officeHours: 'Monday – Friday: 8:00 AM – 6:00 PM | Saturday: 9:00 AM – 1:00 PM',
    mapEmbedQuery: '450 Meridian Plaza',
    mapLatitude: '40.7484',
    mapLongitude: '-73.9857',
    socialLinks: {
      facebook: 'https://facebook.com',
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
      whatsapp: 'https://wa.me/15552849100',
    },
  },
  seo: {
    homeTitle: 'S.K. Construction | Construction Management, General Contracting & Property Development',
    homeDescription:
      'Full-service construction management, general contracting, commercial & residential building, renovations, and property development.',
    aboutTitle: 'About Us | S.K. Construction Engineering & Leadership',
    aboutDescription:
      'Learn about S.K. Construction’s mission, core engineering values, and multidisciplinary project leadership team.',
    servicesTitle: 'Construction Services | S.K. Construction',
    servicesDescription:
      'Construction Management, General Contracting, Property Development, Residential, Commercial, and Renovation solutions.',
    projectsTitle: 'Project Portfolio | S.K. Construction',
    projectsDescription:
      'Explore ongoing and completed commercial, residential, mixed-use, and renovation projects by S.K. Construction.',
    blogTitle: 'Engineering & Industry Insights | S.K. Construction Blog',
    blogDescription:
      'Technical articles on pre-construction cost planning, structural engineering, adaptive reuse, and commercial project delivery.',
    contactTitle: 'Contact & Request a Quote | S.K. Construction',
    contactDescription:
      'Request a project estimate, schedule a site consultation, or reach S.K. Construction via phone, email, or WhatsApp.',
    ogImageUrl: '/src/assets/images/hero_construction_skyline_1797211633470.jpg',
  },
  pagesContent: {
    servicesIntro:
      'Every engagement is structured around clear deliverables, open-book procurement, and single-point site leadership.',
    projectsIntro:
      'Browse our active builds and completed developments across commercial, residential, mixed-use, and adaptive reuse sectors.',
    blogIntro:
      'Field notes, cost-planning frameworks, and engineering perspectives from our project delivery teams.',
    contactIntro:
      'Share your project scope, target timeline, or site location to schedule a pre-construction review with our estimating team.',
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-cm',
    order: 1,
    numberLabel: '01',
    title: 'Construction Management',
    slug: 'construction-management',
    summary:
      'Owner-aligned pre-construction planning, value engineering, bid management, and full-time site controls.',
    description:
      'We act as your dedicated construction manager from schematic design through occupancy, aligning architectural intent with constructability reviews, trade procurement, and real-time schedule governance.',
    deliverables: [
      'Constructability & MEP clash review',
      'Guaranteed Maximum Price (GMP) budgeting',
      'Critical-path master scheduling',
      'Weekly owner cost & progress reporting',
    ],
    iconName: 'Compass',
    imageUrl: '/src/assets/images/about_engineering_team_1797211636248.jpg',
    imageAlt: 'Construction management engineers reviewing structural plans on site',
    featured: true,
  },
  {
    id: 'srv-gc',
    order: 2,
    numberLabel: '02',
    title: 'General Contracting',
    slug: 'general-contracting',
    summary:
      'Disciplined field execution, vetted subcontractor coordination, safety enforcement, and quality assurance.',
    description:
      'Our general contracting teams mobilize self-performed site supervision alongside pre-qualified mechanical, electrical, structural steel, and concrete trades to execute complex scopes cleanly.',
    deliverables: [
      'Lump-sum & competitive hard-bid execution',
      'Subcontractor pre-qualification & safety audits',
      'Daily site supervision & quality checklists',
      'Closeout commissioning & O&M handover',
    ],
    iconName: 'HardHat',
    imageUrl: '/src/assets/images/hero_construction_skyline_1797211633470.jpg',
    imageAlt: 'Steel frame tower crane and general contracting site at dusk',
    featured: true,
  },
  {
    id: 'srv-pd',
    order: 3,
    numberLabel: '03',
    title: 'Property Development',
    slug: 'property-development',
    summary:
      'End-to-end land feasibility, entitlement coordination, capital structuring, and asset delivery.',
    description:
      'We partner with landowners and investment syndicates to transform underutilized parcels into income-producing commercial, retail, and residential assets.',
    deliverables: [
      'Site due diligence & zoning feasibility',
      'Development pro-forma & capital phasing',
      'Design team selection & municipal permitting',
      'Turnkey asset stabilization & handover',
    ],
    iconName: 'Building2',
    imageUrl: '/src/assets/images/project_urban_mixed_use_1797211634870.jpg',
    imageAlt: 'Modern mixed-use urban property development plaza',
    featured: true,
  },
  {
    id: 'srv-res',
    order: 4,
    numberLabel: '04',
    title: 'Residential Construction',
    slug: 'residential-construction',
    summary:
      'Custom architectural homes and multi-family residences engineered for durability and thermal efficiency.',
    description:
      'From hillside architectural concrete estates to multi-unit urban residences, we deliver precision framing, custom millwork, and high-performance building envelopes.',
    deliverables: [
      'Custom single-family & multi-family builds',
      'Architectural concrete & timber framing',
      'High-efficiency glazing & HVAC integration',
      'Dedicated homeowner milestone walkthroughs',
    ],
    iconName: 'Home',
    imageUrl: '/src/assets/images/project_luxury_residential_1797211633752.jpg',
    imageAlt: 'Custom modern concrete and timber residential villa at twilight',
    featured: false,
  },
  {
    id: 'srv-com',
    order: 5,
    numberLabel: '05',
    title: 'Commercial Construction',
    slug: 'commercial-construction',
    summary:
      'Corporate offices, logistics hubs, and retail flagships built for operational longevity and code precision.',
    description:
      'We construct structural steel and curtain-wall commercial facilities engineered to minimize lifecycle maintenance costs while meeting tight tenant-fit-out timelines.',
    deliverables: [
      'Core-and-shell commercial headquarters',
      'Curtain wall & structural steel erection',
      'Commercial MEP & life-safety systems',
      'Turnkey Class-A interior build-outs',
    ],
    iconName: 'Layers',
    imageUrl: '/src/assets/images/project_commercial_tower_1797211633583.jpg',
    imageAlt: 'Completed modern commercial headquarters building with glass facade',
    featured: false,
  },
  {
    id: 'srv-ren',
    order: 6,
    numberLabel: '06',
    title: 'Renovation & Adaptive Reuse',
    slug: 'renovation',
    summary:
      'Structural retrofits, heritage preservation, and occupied-building modernization with minimal downtime.',
    description:
      'Our renovation specialists transform aging industrial warehouses and commercial interiors into high-performing modern workspaces while preserving historic structural character.',
    deliverables: [
      'Structural steel reinforcement & seismic upgrades',
      'Occupied-facility phased renovations',
      'Adaptive reuse of industrial heritage assets',
      'Envelope restoration & energy retrofits',
    ],
    iconName: 'Wrench',
    imageUrl: '/src/assets/images/project_industrial_renovation_1797211634179.jpg',
    imageAlt: 'Restored industrial warehouse interior with exposed steel trusses and glass pavilions',
    featured: false,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'prj-meridian-hq',
    title: 'Meridian Corporate Atrium',
    slug: 'meridian-corporate-atrium',
    category: 'Commercial',
    status: 'Completed',
    location: 'North Business Corridor',
    completionDate: 'October 2025',
    areaSqFt: '185,000 sq. ft.',
    summary:
      'Six-story structural steel and anodized curtain-wall headquarters featuring a travertine civic plaza and rooftop terrace.',
    description:
      'Delivered under a Guaranteed Maximum Price (GMP) contract, S.K. Construction coordinated deep pile foundations, long-span cantilevered steel framing, and high-efficiency triple-glazed curtain wall assembly two weeks ahead of baseline occupancy.',
    clientName: 'Meridian Logistics Holdings',
    metrics: '185,000 sq. ft. · Delivered 14 Days Ahead of Schedule',
    imageUrl: '/src/assets/images/project_commercial_tower_1797211633583.jpg',
    imageAlt: 'Meridian Corporate Atrium completed glass and steel commercial headquarters',
    seoTitle: 'Meridian Corporate Atrium | Commercial Project by S.K. Construction',
    seoDescription: 'Case study of the 185,000 sq. ft. Meridian Corporate Atrium commercial headquarters.',
    featured: true,
  },
  {
    id: 'prj-foundry-row',
    title: 'The Foundry & Row Mixed-Use',
    slug: 'the-foundry-and-row',
    category: 'Property Development',
    status: 'Completed',
    location: 'Riverfront District',
    completionDate: 'June 2025',
    areaSqFt: '240,000 sq. ft.',
    summary:
      'Transit-oriented urban development pairing ground-floor brick retail colonnades with four levels of terraced residences.',
    description:
      'As co-developer and general contractor, S.K. Construction managed brownfield remediation, structural masonry, steel colonnade fabrication, and landscaped podium courtyard construction across a tight urban footprint.',
    clientName: 'Riverfront Urban Partners',
    metrics: '240,000 sq. ft. · 112 Residential Units & 18 Retail Bays',
    imageUrl: '/src/assets/images/project_urban_mixed_use_1797211634870.jpg',
    imageAlt: 'The Foundry and Row mixed-use brick and steel urban development',
    seoTitle: 'The Foundry & Row | Property Development by S.K. Construction',
    seoDescription: '240,000 sq. ft. mixed-use retail and residential urban development.',
    featured: true,
  },
  {
    id: 'prj-crestline-villa',
    title: 'Crestline Concrete Residence',
    slug: 'crestline-concrete-residence',
    category: 'Residential',
    status: 'Completed',
    location: 'Westridge Foothills',
    completionDate: 'March 2025',
    areaSqFt: '8,400 sq. ft.',
    summary:
      'Board-formed architectural concrete residence with cantilevered cedar soffits and custom steel-framed floor-to-ceiling glazing.',
    description:
      'Engineered for sloped terrain, this custom residence integrates post-tensioned retaining walls, hydronic radiant slabs, and precision architectural concrete finishes poured continuously across three elevations.',
    clientName: 'Private Residential Client',
    metrics: '8,400 sq. ft. · Zero Structural Change Orders',
    imageUrl: '/src/assets/images/project_luxury_residential_1797211633752.jpg',
    imageAlt: 'Crestline board-formed concrete and glass custom residential villa',
    seoTitle: 'Crestline Concrete Residence | Custom Residential Build',
    seoDescription: 'Architectural concrete and cedar custom hillside residence.',
    featured: true,
  },
  {
    id: 'prj-ironworks-hub',
    title: 'Ironworks Truss Adaptive Reuse',
    slug: 'ironworks-truss-adaptive-reuse',
    category: 'Renovation',
    status: 'Completed',
    location: 'East Rail Yard',
    completionDate: 'January 2025',
    areaSqFt: '68,000 sq. ft.',
    summary:
      'Structural restoration of a 1920s steel-truss foundry into an acoustically isolated engineering studio and collaborative workspace.',
    description:
      'S.K. Construction sandblasted and reinforced original riveted roof trusses, added seismic moment frames, poured diamond-honed concrete floors, and inserted modular oak-and-glass conference pavilions.',
    clientName: 'Atlas Engineering Collective',
    metrics: '68,000 sq. ft. · Preserved 100% Original Roof Trusses',
    imageUrl: '/src/assets/images/project_industrial_renovation_1797211634179.jpg',
    imageAlt: 'Restored industrial steel truss adaptive reuse workspace',
    seoTitle: 'Ironworks Truss Adaptive Reuse | S.K. Construction Renovation',
    seoDescription: 'Adaptive reuse transformation of a historic steel-truss industrial hall.',
    featured: false,
  },
  {
    id: 'prj-harbor-tower',
    title: 'Harborview Tower Phase II',
    slug: 'harborview-tower-phase-2',
    category: 'Construction Management',
    status: 'Ongoing',
    location: 'Downtown Waterfront',
    completionDate: 'Estimated Q4 2026',
    areaSqFt: '310,000 sq. ft.',
    summary:
      '14-story commercial and medical office tower currently undergoing steel erection and unitized curtain-wall installation.',
    description:
      'Serving as Construction Manager at Risk, S.K. Construction is directing dual-crane vertical logistics, high-strength concrete core slip-forming, and real-time BIM trade coordination across 28 subcontractors.',
    clientName: 'Harborview Capital Partners',
    metrics: '310,000 sq. ft. · Level 12 Steel Topping Out in Progress',
    imageUrl: '/src/assets/images/hero_construction_skyline_1797211633470.jpg',
    imageAlt: 'Harborview Tower Phase II structural steel frame and crane active at dusk',
    seoTitle: 'Harborview Tower Phase II | Ongoing High-Rise Construction',
    seoDescription: 'Active 14-story commercial construction management project.',
    featured: true,
  },
  {
    id: 'prj-civic-annex',
    title: 'Civic Tech Campus Annex',
    slug: 'civic-tech-campus-annex',
    category: 'General Contracting',
    status: 'Ongoing',
    location: 'University Innovation District',
    completionDate: 'Estimated Q2 2027',
    areaSqFt: '115,000 sq. ft.',
    summary:
      'Mass-timber and structural steel laboratory annex currently advancing through foundation caissons and subterranean utility relocation.',
    description:
      'Our general contracting team is executing deep excavation shoring, geothermal borefield integration, and pre-fabricated glulam timber structural procurement to accelerate vertical assembly.',
    clientName: 'Civic Innovation Trust',
    metrics: '115,000 sq. ft. · Foundation & Utility Phase Active',
    imageUrl: '/src/assets/images/about_engineering_team_1797211636248.jpg',
    imageAlt: 'Site engineers reviewing blueprints overlooking steel construction frame',
    seoTitle: 'Civic Tech Campus Annex | General Contracting by S.K. Construction',
    seoDescription: 'Ongoing general contracting for a 115,000 sq. ft. research annex.',
    featured: false,
  },
];

export const DEFAULT_POSTS: BlogPost[] = [
  {
    id: 'post-precon-cost',
    title: 'How Early Pre-Construction Reviews Prevent Late-Stage Structural Change Orders',
    slug: 'pre-construction-reviews-prevent-change-orders',
    category: 'Construction Management',
    excerpt:
      'Why bringing construction managers into schematic design reduces MEP clashes, locks long-lead steel pricing, and protects project contingencies.',
    content:
      'Most budget overruns in commercial construction happen months before excavation begins—when structural drawings, mechanical ductwork elevations, and curtain-wall tolerances are designed in isolation.\n\nAt S.K. Construction, our pre-construction engineers run phased constructability audits at 30%, 60%, and 90% design development. By modeling crane swing radii, slab penetrations, and electrical switchgear clearances early, owners avoid costly field RFIs once steel is already fabricated.\n\nKey actions that consistently preserve 4% to 7% of total construction capital include:\n1. Locking structural steel mill orders and electrical switchboards during design development.\n2. Running open-book bid leveling across at least three pre-qualified subcontractors per major trade.\n3. Separating owner-driven scope upgrades from true field unforeseen conditions through a transparent contingency ledger.',
    authorName: 'Elena Rostova, PE',
    authorRole: 'Director of Construction Management',
    publishedDate: '2026-11-18',
    status: 'published',
    imageUrl: '/src/assets/images/about_engineering_team_1797211636248.jpg',
    imageAlt: 'Engineering directors inspecting architectural construction drawings on site',
    seoTitle: 'Preventing Change Orders Through Pre-Construction | S.K. Construction',
    seoDescription:
      'Learn how early constructability audits and open-book estimating reduce commercial construction risk.',
    readTime: '5 min read',
  },
  {
    id: 'post-adaptive-reuse',
    title: 'Structural Realities of Converting Industrial Warehouses into Modern Offices',
    slug: 'structural-realities-adaptive-reuse',
    category: 'Renovation',
    excerpt:
      'Evaluating existing steel trusses, slab load capacities, and thermal envelope upgrades before committing to an adaptive reuse acquisition.',
    content:
      'Adaptive reuse offers compelling architectural character and faster municipal entitlement compared to ground-up builds—provided the existing structural skeleton is thoroughly tested before closing.\n\nWhen converting early-20th-century masonry and steel-truss buildings into contemporary commercial space, three hidden variables govern feasibility:\n\n1. Truss Reserve Capacity: Adding rooftop HVAC units, acoustic baffles, or suspended glazing requires structural load testing and targeted gusset-plate reinforcement.\n2. Sub-Slab Moisture & Utilities: Existing industrial slabs rarely have modern vapor barriers. Selective trenching for plumbing and floor-box power must be paired with breathable polished concrete sealers.\n3. Clerestory Thermal Performance: Replacing single-pane steel sash windows with thermally broken aluminum frames preserves industrial sightlines while meeting modern energy codes.',
    authorName: 'Marcus Vance',
    authorRole: 'General Superintendent',
    publishedDate: '2026-10-29',
    status: 'published',
    imageUrl: '/src/assets/images/project_industrial_renovation_1797211634179.jpg',
    imageAlt: 'Adaptive reuse interior featuring restored steel trusses and glass office pods',
    seoTitle: 'Adaptive Reuse Structural Guide | S.K. Construction',
    seoDescription:
      'Key structural and envelope considerations when renovating industrial warehouses.',
    readTime: '6 min read',
  },
  {
    id: 'post-gmp-vs-lumpsum',
    title: 'GMP vs. Lump-Sum Contracting: Choosing the Right Delivery Model for Your Asset',
    slug: 'gmp-vs-lump-sum-contracting',
    category: 'Property Development',
    excerpt:
      'A practical breakdown for property developers weighing schedule acceleration under GMP against fixed-price certainty in lump-sum bidding.',
    content:
      'Selecting a contract structure shapes how risk, transparency, and schedule speed operate throughout a build.\n\nGuaranteed Maximum Price (GMP) contracts excel when fast-track schedules require sitework and foundation permits to start while interior finishes are still being refined. Owners gain full visibility into trade buyouts and shared savings clauses.\n\nLump-Sum General Contracting works best when architectural and engineering construction documents are 100% complete and permit-ready, allowing competitive hard bidding with a single fixed contract price.',
    authorName: 'Priya Nair',
    authorRole: 'Head of Pre-Construction & Estimating',
    publishedDate: '2026-09-14',
    status: 'published',
    imageUrl: '/src/assets/images/project_commercial_tower_1797211633583.jpg',
    imageAlt: 'Completed commercial office tower built with GMP construction management',
    seoTitle: 'GMP vs Lump-Sum Contracting | S.K. Construction Insights',
    seoDescription:
      'Compare Guaranteed Maximum Price and Lump-Sum general contracting delivery models.',
    readTime: '4 min read',
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    clientName: 'David Thornton',
    role: 'VP of Real Estate & Facilities',
    organization: 'Meridian Logistics Holdings',
    projectType: 'Commercial Headquarters (185,000 sq. ft.)',
    quote:
      'S.K. Construction identified $420,000 in structural steel and curtain-wall value engineering during pre-construction without compromising a single architectural line. Their weekly cost reports were exact down to the invoice.',
    outcomeMetric: 'Delivered 14 days early & 3.2% under GMP',
    featured: true,
  },
  {
    id: 'test-2',
    clientName: 'Claire Mendoza',
    role: 'Managing Partner',
    organization: 'Riverfront Urban Partners',
    projectType: 'Mixed-Use Development',
    quote:
      'Coordinating 18 ground-floor retail tenants alongside 112 upper-floor residences required relentless site logistics. Marcus and the S.K. field team maintained spotless safety logs and kept our lender draw schedule on track every month.',
    outcomeMetric: 'Zero lost-time safety incidents across 22 months',
    featured: true,
  },
  {
    id: 'test-3',
    clientName: 'Arjun Mehta',
    role: 'Principal Architect',
    organization: 'Atlas Engineering Collective',
    projectType: 'Adaptive Reuse Renovation',
    quote:
      'Most contractors push to drywall over historic structure because it is easier. S.K. Construction respected our exposed riveted trusses and executed polished concrete tolerances that made the building the centerpiece of our studio.',
    outcomeMetric: '100% truss preservation within baseline budget',
    featured: true,
  },
];

export const DEFAULT_MEDIA: MediaAsset[] = [
  {
    id: 'med-hero-skyline',
    title: 'Harborview Tower Construction Dusk',
    type: 'image',
    url: '/src/assets/images/hero_construction_skyline_1797211633470.jpg',
    svgContent: '',
    altText: 'Commercial steel and glass tower under construction at dusk',
    category: 'Hero & Commercial',
  },
  {
    id: 'med-commercial',
    title: 'Meridian Corporate Atrium',
    type: 'image',
    url: '/src/assets/images/project_commercial_tower_1797211633583.jpg',
    svgContent: '',
    altText: 'Completed glass and dark steel corporate headquarters',
    category: 'Commercial',
  },
  {
    id: 'med-residential',
    title: 'Crestline Concrete Residence',
    type: 'image',
    url: '/src/assets/images/project_luxury_residential_1797211633752.jpg',
    svgContent: '',
    altText: 'Board-formed concrete and cedar luxury home at twilight',
    category: 'Residential',
  },
  {
    id: 'med-mixed-use',
    title: 'The Foundry & Row Plaza',
    type: 'image',
    url: '/src/assets/images/project_urban_mixed_use_1797211634870.jpg',
    svgContent: '',
    altText: 'Urban brick and steel mixed-use development with landscaped terraces',
    category: 'Property Development',
  },
  {
    id: 'med-renovation',
    title: 'Ironworks Truss Adaptive Reuse',
    type: 'image',
    url: '/src/assets/images/project_industrial_renovation_1797211634179.jpg',
    svgContent: '',
    altText: 'Restored steel truss warehouse workspace with glass meeting pavilions',
    category: 'Renovation',
  },
  {
    id: 'med-team',
    title: 'Engineering & Site Leadership',
    type: 'image',
    url: '/src/assets/images/about_engineering_team_1797211636248.jpg',
    svgContent: '',
    altText: 'Engineers reviewing architectural drawings in site office',
    category: 'About & Team',
  },
  {
    id: 'med-svg-crest',
    title: 'S.K. Construction Architectural Crest (Layered SVG)',
    type: 'svg',
    url: '',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <g id="layer-backdrop" data-layer-name="Blueprint Grid Backdrop">
    <rect width="640" height="360" fill="#0F223D" rx="12" />
    <path d="M0 90 H640 M0 180 H640 M0 270 H640 M160 0 V360 M320 0 V360 M480 0 V360" stroke="#1E3A5F" stroke-width="1" />
  </g>
  <g id="layer-structure" data-layer-name="Steel Frame Geometry">
    <polygon points="110,270 110,120 205,70 300,120 300,270" fill="none" stroke="#D99B1E" stroke-width="5" />
    <line x1="205" y1="70" x2="205" y2="270" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4" />
    <rect x="145" y="165" width="42" height="105" fill="#1E3A5F" stroke="#F8FAFC" stroke-width="2" />
    <rect x="223" y="140" width="42" height="130" fill="#1E3A5F" stroke="#F8FAFC" stroke-width="2" />
  </g>
  <g id="layer-wordmark" data-layer-name="Brand Typography">
    <text x="345" y="165" fill="#FFFFFF" font-family="Outfit, sans-serif" font-size="34" font-weight="700">S.K. CONSTRUCTION</text>
    <text x="345" y="202" fill="#D99B1E" font-family="DM Sans, sans-serif" font-size="14" font-weight="600">MANAGEMENT · CONTRACTING · DEVELOPMENT</text>
    <text x="345" y="236" fill="#CBD5E1" font-family="JetBrains Mono, monospace" font-size="12">STRUCTURAL GRID SPEC // 2026</text>
  </g>
</svg>`,
    altText: 'Editable layered architectural SVG crest for S.K. Construction',
    category: 'Layered SVG',
  },
  {
    id: 'med-svg-workflow',
    title: 'Site Delivery Workflow Diagram (Layered SVG)',
    type: 'svg',
    url: '',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" width="720" height="300">
  <g id="layer-canvas" data-layer-name="Canvas Surface">
    <rect width="720" height="300" fill="#F8FAFC" rx="10" />
    <rect x="16" y="16" width="688" height="268" fill="none" stroke="#CBD5E1" stroke-width="1.5" rx="6" />
  </g>
  <g id="layer-connectors" data-layer-name="Phase Connectors">
    <line x1="190" y1="150" x2="260" y2="150" stroke="#D99B1E" stroke-width="3" />
    <line x1="440" y1="150" x2="510" y2="150" stroke="#D99B1E" stroke-width="3" />
  </g>
  <g id="layer-phases" data-layer-name="Delivery Phase Blocks">
    <rect x="40" y="95" width="150" height="110" fill="#0F223D" rx="8" />
    <rect x="260" y="95" width="180" height="110" fill="#1E242B" rx="8" />
    <rect x="510" y="95" width="170" height="110" fill="#0F223D" rx="8" />
  </g>
  <g id="layer-labels" data-layer-name="Editable Phase Copy">
    <text x="58" y="135" fill="#D99B1E" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">PHASE 01</text>
    <text x="58" y="162" fill="#FFFFFF" font-family="Outfit, sans-serif" font-size="16" font-weight="600">Pre-Construction</text>
    <text x="278" y="135" fill="#D99B1E" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">PHASE 02</text>
    <text x="278" y="162" fill="#FFFFFF" font-family="Outfit, sans-serif" font-size="16" font-weight="600">Field Execution</text>
    <text x="528" y="135" fill="#D99B1E" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">PHASE 03</text>
    <text x="528" y="162" fill="#FFFFFF" font-family="Outfit, sans-serif" font-size="16" font-weight="600">Commissioning</text>
  </g>
</svg>`,
    altText: 'Three-phase construction delivery diagram with editable SVG layers',
    category: 'Layered SVG',
  },
];
