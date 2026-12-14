import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from '../lib/firebase';
import {
  DEFAULT_MEDIA,
  DEFAULT_POSTS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultSiteData';
import {
  AdminUserRecord,
  BlogPost,
  EnquiryItem,
  MediaAsset,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from '../types/cms';

interface CmsContextValue {
  // Auth & Connection
  authReady: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  demoAdminMode: boolean;
  setDemoAdminMode: (enabled: boolean) => void;
  firestoreConnected: boolean | null;
  hasFirestoreConfigDoc: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Live vs Draft Preview
  siteConfig: SiteConfig;
  draftConfig: SiteConfig;
  setDraftConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  hasUnsavedDraft: boolean;
  previewingDraft: boolean;
  setPreviewingDraft: (val: boolean) => void;
  discardDraft: () => void;
  publishSiteConfig: (configToSave?: SiteConfig) => Promise<void>;

  // Collections
  services: ServiceItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
  media: MediaAsset[];
  enquiries: EnquiryItem[];
  admins: AdminUserRecord[];
  loadingData: boolean;

  // CRUD Mutations
  saveService: (item: ServiceItem) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveProject: (item: ProjectItem) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  savePost: (item: BlogPost) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  saveTestimonial: (item: TestimonialItem) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveMediaAsset: (item: MediaAsset) => Promise<void>;
  deleteMediaAsset: (id: string) => Promise<void>;
  submitEnquiry: (
    payload: Omit<EnquiryItem, 'id' | 'status' | 'createdAt'>
  ) => Promise<void>;
  updateEnquiryStatus: (
    id: string,
    status: EnquiryItem['status']
  ) => Promise<void>;
  deleteEnquiry: (id: string) => Promise<void>;
  seedDefaultsToFirestore: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

const FONT_STACK_MAP: Record<string, string> = {
  Outfit: "'Outfit', system-ui, sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', system-ui, sans-serif",
  'Playfair Display': "'Playfair Display', Georgia, serif",
  'DM Sans': "'DM Sans', system-ui, sans-serif",
  'Public Sans': "'Public Sans', system-ui, sans-serif",
};

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [demoAdminMode, setDemoAdminMode] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState<boolean | null>(null);
  const [hasFirestoreConfigDoc, setHasFirestoreConfigDoc] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [previewingDraft, setPreviewingDraft] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_POSTS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [media, setMedia] = useState<MediaAsset[]>(DEFAULT_MEDIA);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);

  // Check Firestore startup connectivity
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setFirestoreConnected(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  // Auth gate & Admin role verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAuthorizedAdmin(false);
        setAuthReady(true);
        return;
      }

      const isBootstrapped =
        currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL && currentUser.emailVerified;

      if (isBootstrapped) {
        setIsAuthorizedAdmin(true);
        setDemoAdminMode(false);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAuthorizedAdmin(adminSnap.exists() && currentUser.emailVerified);
        if (adminSnap.exists()) {
          setDemoAdminMode(false);
        }
      } catch {
        setIsAuthorizedAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Load public CMS data & admin-restricted collections
  const loadPublicAndAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      // 1. SiteConfig (1 document read)
      try {
        const configSnap = await getDoc(doc(db, 'siteConfig', 'main'));
        if (configSnap.exists()) {
          const data = configSnap.data() as Partial<SiteConfig>;
          const merged: SiteConfig = {
            ...DEFAULT_SITE_CONFIG,
            ...data,
            theme: { ...DEFAULT_SITE_CONFIG.theme, ...(data.theme || {}) },
            hero: { ...DEFAULT_SITE_CONFIG.hero, ...(data.hero || {}) },
            intro: { ...DEFAULT_SITE_CONFIG.intro, ...(data.intro || {}) },
            about: { ...DEFAULT_SITE_CONFIG.about, ...(data.about || {}) },
            footer: { ...DEFAULT_SITE_CONFIG.footer, ...(data.footer || {}) },
            contact: {
              ...DEFAULT_SITE_CONFIG.contact,
              ...(data.contact || {}),
              socialLinks: {
                ...DEFAULT_SITE_CONFIG.contact.socialLinks,
                ...(data.contact?.socialLinks || {}),
              },
            },
            seo: { ...DEFAULT_SITE_CONFIG.seo, ...(data.seo || {}) },
            pagesContent: { ...DEFAULT_SITE_CONFIG.pagesContent, ...(data.pagesContent || {}) },
          };
          setSiteConfig(merged);
          setDraftConfig(merged);
          setHasFirestoreConfigDoc(true);
        } else {
          setHasFirestoreConfigDoc(false);
        }
      } catch (err) {
        console.warn('SiteConfig read skipped or offline:', err);
      }

      // 2. Services
      try {
        const srvSnap = await getDocs(
          query(collection(db, 'services'), orderBy('order', 'asc'), limit(25))
        );
        if (!srvSnap.empty) {
          setServices(srvSnap.docs.map((d) => d.data() as ServiceItem));
        }
      } catch {
        // Fallback to defaults
      }

      // 3. Projects
      try {
        const prjSnap = await getDocs(query(collection(db, 'projects'), limit(50)));
        if (!prjSnap.empty) {
          setProjects(prjSnap.docs.map((d) => d.data() as ProjectItem));
        }
      } catch {
        // Fallback to defaults
      }

      // 4. Posts (published for public, all for admin)
      try {
        const postsQuery = isAuthorizedAdmin
          ? query(collection(db, 'posts'), limit(50))
          : query(
              collection(db, 'posts'),
              where('status', '==', 'published'),
              limit(50)
            );
        const postSnap = await getDocs(postsQuery);
        if (!postSnap.empty) {
          setPosts(postSnap.docs.map((d) => d.data() as BlogPost));
        }
      } catch {
        // Fallback to defaults
      }

      // 5. Testimonials
      try {
        const testSnap = await getDocs(query(collection(db, 'testimonials'), limit(25)));
        if (!testSnap.empty) {
          setTestimonials(testSnap.docs.map((d) => d.data() as TestimonialItem));
        }
      } catch {
        // Fallback to defaults
      }

      // 6. Media Library
      try {
        const medSnap = await getDocs(query(collection(db, 'media'), limit(50)));
        if (!medSnap.empty) {
          setMedia(medSnap.docs.map((d) => d.data() as MediaAsset));
        }
      } catch {
        // Fallback to defaults
      }

      // 7. Admin-Only Collections (Enquiries & Admins)
      if (isAuthorizedAdmin) {
        try {
          const enqSnap = await getDocs(
            query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(50))
          );
          setEnquiries(
            enqSnap.docs.map((d) => {
              const raw = d.data();
              const createdAtIso =
                raw.createdAt && typeof raw.createdAt.toDate === 'function'
                  ? raw.createdAt.toDate().toISOString()
                  : new Date().toISOString();
              return { ...(raw as EnquiryItem), createdAt: createdAtIso };
            })
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'enquiries');
        }

        try {
          const admSnap = await getDocs(query(collection(db, 'admins'), limit(20)));
          setAdmins(admSnap.docs.map((d) => d.data() as AdminUserRecord));
        } catch {
          // Optional admins list
        }
      } else {
        setEnquiries([]);
      }
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (!authReady) return;
    loadPublicAndAdminData();
  }, [authReady, loadPublicAndAdminData]);

  // Active config (live vs draft preview)
  const activeConfig = previewingDraft ? draftConfig : siteConfig;

  const hasUnsavedDraft = useMemo(
    () => JSON.stringify(draftConfig) !== JSON.stringify(siteConfig),
    [draftConfig, siteConfig]
  );

  // Sync theme CSS custom properties
  useEffect(() => {
    const t = activeConfig.theme;
    const root = document.documentElement;
    root.style.setProperty('--sk-navy', t.primaryNavy);
    root.style.setProperty('--sk-charcoal', t.charcoal);
    root.style.setProperty('--sk-gold', t.accentGold);
    root.style.setProperty('--sk-surface', t.surfaceTint);
    root.style.setProperty(
      '--sk-font-display',
      FONT_STACK_MAP[t.displayFont] || FONT_STACK_MAP.Outfit
    );
    root.style.setProperty(
      '--sk-font-body',
      FONT_STACK_MAP[t.bodyFont] || FONT_STACK_MAP['DM Sans']
    );
  }, [activeConfig.theme]);

  const loginWithGoogle = async () => {
    await signInWithGoogle();
  };

  const logout = async () => {
    setDemoAdminMode(false);
    setPreviewingDraft(false);
    await signOutUser();
  };

  const discardDraft = () => {
    setDraftConfig(siteConfig);
    setPreviewingDraft(false);
  };

  const publishSiteConfig = async (configToSave?: SiteConfig) => {
    const target = configToSave || draftConfig;
    if (isAuthorizedAdmin && auth.currentUser) {
      const payload = {
        ...target,
        logoSvg: target.logoSvg || '',
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser.uid,
      };
      try {
        await setDoc(doc(db, 'siteConfig', 'main'), payload);
        setHasFirestoreConfigDoc(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/main');
      }
    }
    setSiteConfig(target);
    setDraftConfig(target);
    setPreviewingDraft(false);
  };

  const saveService = async (item: ServiceItem) => {
    const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const cleanItem: ServiceItem = {
      ...item,
      id: cleanId,
      deliverables: item.deliverables.slice(0, 10),
    };
    if (isAuthorizedAdmin) {
      try {
        await setDoc(doc(db, 'services', cleanId), {
          ...cleanItem,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `services/${cleanId}`);
      }
    }
    setServices((prev) => {
      const exists = prev.some((s) => s.id === cleanId);
      const next = exists
        ? prev.map((s) => (s.id === cleanId ? cleanItem : s))
        : [...prev, cleanItem];
      return next.sort((a, b) => a.order - b.order);
    });
  };

  const deleteService = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'services', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
      }
    }
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const saveProject = async (item: ProjectItem) => {
    const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const cleanItem: ProjectItem = { ...item, id: cleanId };
    if (isAuthorizedAdmin) {
      try {
        await setDoc(doc(db, 'projects', cleanId), {
          ...cleanItem,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `projects/${cleanId}`);
      }
    }
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === cleanId);
      return exists
        ? prev.map((p) => (p.id === cleanId ? cleanItem : p))
        : [cleanItem, ...prev];
    });
  };

  const deleteProject = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
      }
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const savePost = async (item: BlogPost) => {
    const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const cleanItem: BlogPost = { ...item, id: cleanId };
    if (isAuthorizedAdmin) {
      try {
        await setDoc(doc(db, 'posts', cleanId), {
          ...cleanItem,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `posts/${cleanId}`);
      }
    }
    setPosts((prev) => {
      const exists = prev.some((p) => p.id === cleanId);
      return exists
        ? prev.map((p) => (p.id === cleanId ? cleanItem : p))
        : [cleanItem, ...prev];
    });
  };

  const deletePost = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'posts', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `posts/${id}`);
      }
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const saveTestimonial = async (item: TestimonialItem) => {
    const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const cleanItem: TestimonialItem = { ...item, id: cleanId };
    if (isAuthorizedAdmin) {
      try {
        await setDoc(doc(db, 'testimonials', cleanId), {
          ...cleanItem,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `testimonials/${cleanId}`);
      }
    }
    setTestimonials((prev) => {
      const exists = prev.some((t) => t.id === cleanId);
      return exists
        ? prev.map((t) => (t.id === cleanId ? cleanItem : t))
        : [cleanItem, ...prev];
    });
  };

  const deleteTestimonial = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'testimonials', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
      }
    }
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  const saveMediaAsset = async (item: MediaAsset) => {
    const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    const uid = auth.currentUser?.uid || 'local-demo';
    const cleanItem: MediaAsset = {
      ...item,
      id: cleanId,
      createdBy: item.createdBy || uid,
    };
    if (isAuthorizedAdmin && auth.currentUser) {
      try {
        const ref = doc(db, 'media', cleanId);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            title: cleanItem.title,
            type: cleanItem.type,
            url: cleanItem.url,
            svgContent: cleanItem.svgContent,
            altText: cleanItem.altText,
            category: cleanItem.category,
          });
        } else {
          await setDoc(ref, {
            id: cleanId,
            title: cleanItem.title,
            type: cleanItem.type,
            url: cleanItem.url,
            svgContent: cleanItem.svgContent,
            altText: cleanItem.altText,
            category: cleanItem.category,
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `media/${cleanId}`);
      }
    }
    setMedia((prev) => {
      const exists = prev.some((m) => m.id === cleanId);
      return exists
        ? prev.map((m) => (m.id === cleanId ? cleanItem : m))
        : [cleanItem, ...prev];
    });
  };

  const deleteMediaAsset = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'media', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `media/${id}`);
      }
    }
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const submitEnquiry = async (
    payload: Omit<EnquiryItem, 'id' | 'status' | 'createdAt'>
  ) => {
    const id = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const record = {
      id,
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 160),
      phone: payload.phone.trim().slice(0, 40),
      company: payload.company.trim().slice(0, 140),
      serviceType: payload.serviceType.trim().slice(0, 100),
      projectBudget: payload.projectBudget.trim().slice(0, 80),
      message: payload.message.trim().slice(0, 3000),
      status: 'new' as const,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'enquiries', id), record);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enquiries/${id}`);
    }

    if (isAuthorizedAdmin || demoAdminMode) {
      setEnquiries((prev) => [
        { ...record, createdAt: new Date().toISOString() },
        ...prev,
      ]);
    }
  };

  const updateEnquiryStatus = async (
    id: string,
    status: EnquiryItem['status']
  ) => {
    if (isAuthorizedAdmin) {
      try {
        await updateDoc(doc(db, 'enquiries', id), { status });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${id}`);
      }
    }
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e))
    );
  };

  const deleteEnquiry = async (id: string) => {
    if (isAuthorizedAdmin) {
      try {
        await deleteDoc(doc(db, 'enquiries', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
      }
    }
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  const seedDefaultsToFirestore = async () => {
    if (!isAuthorizedAdmin || !auth.currentUser) return;
    const uid = auth.currentUser.uid;
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'siteConfig', 'main'), {
        ...siteConfig,
        logoSvg: siteConfig.logoSvg || '',
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });

      services.slice(0, 10).forEach((s) => {
        batch.set(doc(db, 'services', s.id), { ...s, updatedAt: serverTimestamp() });
      });
      projects.slice(0, 10).forEach((p) => {
        batch.set(doc(db, 'projects', p.id), { ...p, updatedAt: serverTimestamp() });
      });
      posts.slice(0, 10).forEach((post) => {
        batch.set(doc(db, 'posts', post.id), { ...post, updatedAt: serverTimestamp() });
      });
      testimonials.slice(0, 10).forEach((t) => {
        batch.set(doc(db, 'testimonials', t.id), { ...t, updatedAt: serverTimestamp() });
      });
      media.slice(0, 10).forEach((m) => {
        batch.set(doc(db, 'media', m.id), {
          id: m.id,
          title: m.title,
          type: m.type,
          url: m.url,
          svgContent: m.svgContent,
          altText: m.altText,
          category: m.category,
          createdBy: uid,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();
      setHasFirestoreConfigDoc(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch-seed');
    }
  };

  return (
    <CmsContext.Provider
      value={{
        authReady,
        user,
        isAuthorizedAdmin,
        demoAdminMode,
        setDemoAdminMode,
        firestoreConnected,
        hasFirestoreConfigDoc,
        loginWithGoogle,
        logout,
        siteConfig: activeConfig,
        draftConfig,
        setDraftConfig,
        hasUnsavedDraft,
        previewingDraft,
        setPreviewingDraft,
        discardDraft,
        publishSiteConfig,
        services,
        projects,
        posts,
        testimonials,
        media,
        enquiries,
        admins,
        loadingData,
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
        submitEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        seedDefaultsToFirestore,
        refreshData: loadPublicAndAdminData,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
