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
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/src/services/firebase/config';
import { handleFirestoreError, OperationType } from '@/src/services/firebase/errorHandler';
import type {
  AdminAuditEntry,
  Category,
  GalleryItem,
  MasterProfile,
  ReviewItem,
  ServiceItem,
  StudioSettings,
} from '@/src/types';
import {
  DEMO_CATEGORIES,
  DEMO_GALLERY,
  DEMO_MASTERS,
  DEMO_REVIEWS,
  DEMO_SERVICES,
  DEMO_SETTINGS,
} from '@/src/data/demoData';

export interface PublicCatalogSnapshot {
  services: ServiceItem[];
  categories: Category[];
  masters: MasterProfile[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  settings: StudioSettings;
  isUsingDemoData: boolean;
}

const SETTINGS_DOC_ID = 'studio';

function sortByOrder<T extends { displayOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export async function loadPublicCatalog(): Promise<PublicCatalogSnapshot> {
  if (!db) {
    return {
      services: DEMO_SERVICES,
      categories: DEMO_CATEGORIES,
      masters: DEMO_MASTERS,
      gallery: DEMO_GALLERY,
      reviews: DEMO_REVIEWS,
      settings: DEMO_SETTINGS,
      isUsingDemoData: true,
    };
  }

  try {
    const [servicesSnap, categoriesSnap, mastersSnap, gallerySnap, reviewsSnap, settingsSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'services'), where('isPublished', '==', true), limit(100))),
        getDocs(query(collection(db, 'categories'), where('isActive', '==', true), limit(50))),
        getDocs(query(collection(db, 'masters'), where('isActive', '==', true), limit(50))),
        getDocs(query(collection(db, 'gallery'), where('isPublished', '==', true), limit(100))),
        getDocs(query(collection(db, 'reviews'), where('isPublished', '==', true), limit(50))),
        getDoc(doc(db, 'settings', SETTINGS_DOC_ID)),
      ]);

    const services = sortByOrder(
      servicesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) })),
    );
    const categories = sortByOrder(
      categoriesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })),
    );
    const masters = sortByOrder(
      mastersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MasterProfile, 'id'>) })),
    );
    const gallery = sortByOrder(
      gallerySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })),
    );
    const reviews = reviewsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }));
    const settings = settingsSnap.exists()
      ? ({ ...DEMO_SETTINGS, ...(settingsSnap.data() as Partial<StudioSettings>) } as StudioSettings)
      : DEMO_SETTINGS;

    const hasRealContent = services.length > 0 || masters.length > 0 || categories.length > 0;

    return {
      services: services.length > 0 ? services : DEMO_SERVICES,
      categories: categories.length > 0 ? categories : DEMO_CATEGORIES,
      masters: masters.length > 0 ? masters : DEMO_MASTERS,
      gallery: gallery.length > 0 ? gallery : DEMO_GALLERY,
      reviews: reviews.length > 0 ? reviews : DEMO_REVIEWS,
      settings,
      isUsingDemoData: !hasRealContent,
    };
  } catch (err) {
    console.warn('Firestore public load fell back to demo catalog:', err);
    return {
      services: DEMO_SERVICES,
      categories: DEMO_CATEGORIES,
      masters: DEMO_MASTERS,
      gallery: DEMO_GALLERY,
      reviews: DEMO_REVIEWS,
      settings: DEMO_SETTINGS,
      isUsingDemoData: true,
    };
  }
}

export async function loadAdminCatalog(): Promise<{
  services: ServiceItem[];
  categories: Category[];
  masters: MasterProfile[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  settings: StudioSettings;
  auditLogs: AdminAuditEntry[];
}> {
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }

  try {
    const [servicesSnap, categoriesSnap, mastersSnap, gallerySnap, reviewsSnap, settingsSnap, auditSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'services'), limit(200))),
        getDocs(query(collection(db, 'categories'), limit(100))),
        getDocs(query(collection(db, 'masters'), limit(100))),
        getDocs(query(collection(db, 'gallery'), limit(200))),
        getDocs(query(collection(db, 'reviews'), limit(100))),
        getDoc(doc(db, 'settings', SETTINGS_DOC_ID)),
        getDocs(query(collection(db, 'adminAudit'), orderBy('createdAt', 'desc'), limit(50))),
      ]);

    return {
      services: sortByOrder(servicesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))),
      categories: sortByOrder(categoriesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))),
      masters: sortByOrder(mastersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MasterProfile, 'id'>) }))),
      gallery: sortByOrder(gallerySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))),
      reviews: reviewsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) })),
      settings: settingsSnap.exists()
        ? ({ ...DEMO_SETTINGS, ...(settingsSnap.data() as Partial<StudioSettings>) } as StudioSettings)
        : DEMO_SETTINGS,
      auditLogs: auditSnap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          action: String(data.action ?? ''),
          entityType: (data.entityType as AdminAuditEntry['entityType']) ?? 'settings',
          entityId: String(data.entityId ?? ''),
          summary: String(data.summary ?? ''),
          actorEmail: String(data.actorEmail ?? ''),
          createdAt: String(data.createdAtIso ?? new Date().toISOString()),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminCatalog');
  }
}

async function logAudit(
  actorEmail: string,
  action: string,
  entityType: AdminAuditEntry['entityType'],
  entityId: string,
  summary: string,
): Promise<void> {
  if (!db) return;
  try {
    const id = `aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    await setDoc(doc(db, 'adminAudit', id), {
      action: action.slice(0, 40),
      entityType,
      entityId: entityId.slice(0, 128),
      summary: summary.slice(0, 300),
      actorEmail: actorEmail.slice(0, 128),
      createdAtIso: new Date().toISOString(),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

export async function saveServiceDoc(service: ServiceItem, actorEmail: string, isNew: boolean): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    const ref = doc(db, 'services', service.id);
    const payload = {
      slug: service.slug.slice(0, 80),
      categoryId: service.categoryId.slice(0, 128),
      name: {
        ru: service.name.ru.slice(0, 120),
        tj: service.name.tj.slice(0, 120),
        en: service.name.en.slice(0, 120),
      },
      shortDescription: {
        ru: service.shortDescription.ru.slice(0, 240),
        tj: service.shortDescription.tj.slice(0, 240),
        en: service.shortDescription.en.slice(0, 240),
      },
      description: {
        ru: service.description.ru.slice(0, 2000),
        tj: service.description.tj.slice(0, 2000),
        en: service.description.en.slice(0, 2000),
      },
      price: Math.max(0, Math.round(service.price)),
      currency: 'TJS' as const,
      durationMinutes: Math.max(10, Math.min(720, Math.round(service.durationMinutes))),
      imageUrl: service.imageUrl.slice(0, 1000),
      masterIds: service.masterIds.slice(0, 25),
      isPublished: Boolean(service.isPublished),
      isFeatured: Boolean(service.isFeatured),
      displayOrder: Math.max(0, Math.round(service.displayOrder)),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    await setDoc(ref, payload, { merge: true });
    await logAudit(actorEmail, isNew ? 'create' : 'update', 'service', service.id, `Услуга: ${service.name.ru}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `services/${service.id}`);
  }
}

export async function deleteServiceDoc(serviceId: string, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await deleteDoc(doc(db, 'services', serviceId));
    await logAudit(actorEmail, 'delete', 'service', serviceId, `Удалена услуга ${serviceId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function saveCategoryDoc(category: Category, actorEmail: string, isNew: boolean): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await setDoc(
      doc(db, 'categories', category.id),
      {
        slug: category.slug.slice(0, 80),
        name: {
          ru: category.name.ru.slice(0, 100),
          tj: category.name.tj.slice(0, 100),
          en: category.name.en.slice(0, 100),
        },
        description: {
          ru: category.description.ru.slice(0, 300),
          tj: category.description.tj.slice(0, 300),
          en: category.description.en.slice(0, 300),
        },
        displayOrder: Math.max(0, Math.round(category.displayOrder)),
        isActive: Boolean(category.isActive),
        updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      },
      { merge: true },
    );
    await logAudit(actorEmail, isNew ? 'create' : 'update', 'category', category.id, `Категория: ${category.name.ru}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `categories/${category.id}`);
  }
}

export async function deleteCategoryDoc(categoryId: string, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    await logAudit(actorEmail, 'delete', 'category', categoryId, `Удалена категория ${categoryId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function saveMasterDoc(master: MasterProfile, actorEmail: string, isNew: boolean): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await setDoc(
      doc(db, 'masters', master.id),
      {
        slug: master.slug.slice(0, 80),
        name: master.name.slice(0, 120),
        position: {
          ru: master.position.ru.slice(0, 120),
          tj: master.position.tj.slice(0, 120),
          en: master.position.en.slice(0, 120),
        },
        biography: {
          ru: master.biography.ru.slice(0, 1500),
          tj: master.biography.tj.slice(0, 1500),
          en: master.biography.en.slice(0, 1500),
        },
        experienceYears: Math.max(0, Math.min(60, Math.round(master.experienceYears))),
        specializations: master.specializations.slice(0, 20),
        serviceIds: master.serviceIds.slice(0, 40),
        portraitUrl: master.portraitUrl.slice(0, 1000),
        portfolioUrls: master.portfolioUrls.slice(0, 20),
        isActive: Boolean(master.isActive),
        displayOrder: Math.max(0, Math.round(master.displayOrder)),
        updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      },
      { merge: true },
    );
    await logAudit(actorEmail, isNew ? 'create' : 'update', 'master', master.id, `Мастер: ${master.name}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `masters/${master.id}`);
  }
}

export async function deleteMasterDoc(masterId: string, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await deleteDoc(doc(db, 'masters', masterId));
    await logAudit(actorEmail, 'delete', 'master', masterId, `Удалён мастер ${masterId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `masters/${masterId}`);
  }
}

export async function saveGalleryDoc(item: GalleryItem, actorEmail: string, isNew: boolean): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await setDoc(
      doc(db, 'gallery', item.id),
      {
        title: {
          ru: item.title.ru.slice(0, 120),
          tj: item.title.tj.slice(0, 120),
          en: item.title.en.slice(0, 120),
        },
        caption: {
          ru: item.caption.ru.slice(0, 300),
          tj: item.caption.tj.slice(0, 300),
          en: item.caption.en.slice(0, 300),
        },
        category: item.category.slice(0, 60),
        imageUrl: item.imageUrl.slice(0, 1000),
        aspect: item.aspect,
        isPublished: Boolean(item.isPublished),
        displayOrder: Math.max(0, Math.round(item.displayOrder)),
        updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      },
      { merge: true },
    );
    await logAudit(actorEmail, isNew ? 'create' : 'update', 'gallery', item.id, `Галерея: ${item.title.ru}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `gallery/${item.id}`);
  }
}

export async function deleteGalleryDoc(itemId: string, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await deleteDoc(doc(db, 'gallery', itemId));
    await logAudit(actorEmail, 'delete', 'gallery', itemId, `Удалено фото ${itemId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${itemId}`);
  }
}

export async function saveReviewDoc(review: ReviewItem, actorEmail: string, isNew: boolean): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await setDoc(
      doc(db, 'reviews', review.id),
      {
        authorName: review.authorName.slice(0, 100),
        rating: Math.max(1, Math.min(5, Math.round(review.rating))),
        text: {
          ru: review.text.ru.slice(0, 800),
          tj: review.text.tj.slice(0, 800),
          en: review.text.en.slice(0, 800),
        },
        serviceName: {
          ru: review.serviceName.ru.slice(0, 100),
          tj: review.serviceName.tj.slice(0, 100),
          en: review.serviceName.en.slice(0, 100),
        },
        isPublished: Boolean(review.isPublished),
        createdAtLabel: review.createdAtLabel.slice(0, 20),
        updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      },
      { merge: true },
    );
    await logAudit(actorEmail, isNew ? 'create' : 'update', 'review', review.id, `Отзыв: ${review.authorName}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `reviews/${review.id}`);
  }
}

export async function deleteReviewDoc(reviewId: string, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
    await logAudit(actorEmail, 'delete', 'review', reviewId, `Удалён отзыв ${reviewId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

export async function saveSettingsDoc(settings: StudioSettings, actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    await setDoc(
      doc(db, 'settings', SETTINGS_DOC_ID),
      {
        brandName: settings.brandName.slice(0, 120),
        logoUrl: settings.logoUrl.slice(0, 1000),
        heroImageUrl: settings.heroImageUrl.slice(0, 1000),
        interiorImageUrl: settings.interiorImageUrl.slice(0, 1000),
        phone: settings.phone.slice(0, 32),
        whatsapp: settings.whatsapp.slice(0, 32),
        instagram: settings.instagram.slice(0, 300),
        telegramHandle: settings.telegramHandle.slice(0, 64),
        building: settings.building.slice(0, 120),
        city: settings.city,
        address: settings.address,
        mapsUrl: settings.mapsUrl.slice(0, 500),
        workingHours: settings.workingHours,
        heroHeadline: settings.heroHeadline,
        heroSubtitle: settings.heroSubtitle,
        aboutIntro: settings.aboutIntro,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAudit(actorEmail, 'update', 'settings', SETTINGS_DOC_ID, 'Обновлены настройки студии');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `settings/${SETTINGS_DOC_ID}`);
  }
}

/**
 * Explicit owner-triggered one-time seed so the live Firestore database
 * immediately reflects starter MijMary Rose data (Khujand, Rudaki Plaza).
 * Never runs automatically on mount.
 */
export async function seedInitialFirestoreCatalog(actorEmail: string): Promise<void> {
  if (!db) throw new Error('Firestore не инициализирован');
  try {
    const batch = writeBatch(db);
    for (const cat of DEMO_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        isActive: cat.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const master of DEMO_MASTERS) {
      batch.set(doc(db, 'masters', master.id), {
        slug: master.slug,
        name: master.name,
        position: master.position,
        biography: master.biography,
        experienceYears: master.experienceYears,
        specializations: master.specializations,
        serviceIds: master.serviceIds,
        portraitUrl: master.portraitUrl,
        portfolioUrls: master.portfolioUrls,
        isActive: master.isActive,
        displayOrder: master.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const srv of DEMO_SERVICES) {
      batch.set(doc(db, 'services', srv.id), {
        slug: srv.slug,
        categoryId: srv.categoryId,
        name: srv.name,
        shortDescription: srv.shortDescription,
        description: srv.description,
        price: srv.price,
        currency: 'TJS',
        durationMinutes: srv.durationMinutes,
        imageUrl: srv.imageUrl,
        masterIds: srv.masterIds,
        isPublished: srv.isPublished,
        isFeatured: Boolean(srv.isFeatured),
        displayOrder: srv.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const gal of DEMO_GALLERY) {
      batch.set(doc(db, 'gallery', gal.id), {
        title: gal.title,
        caption: gal.caption,
        category: gal.category,
        imageUrl: gal.imageUrl,
        aspect: gal.aspect,
        isPublished: gal.isPublished,
        displayOrder: gal.displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const rev of DEMO_REVIEWS) {
      batch.set(doc(db, 'reviews', rev.id), {
        authorName: rev.authorName,
        rating: rev.rating,
        text: rev.text,
        serviceName: rev.serviceName,
        isPublished: rev.isPublished,
        createdAtLabel: rev.createdAtLabel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'settings', SETTINGS_DOC_ID), {
      ...DEMO_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logAudit(actorEmail, 'seed', 'settings', SETTINGS_DOC_ID, 'Загружены стартовые данные каталога');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}
