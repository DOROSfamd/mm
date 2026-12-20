import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEMO_CATEGORIES,
  DEMO_GALLERY,
  DEMO_MASTERS,
  DEMO_REVIEWS,
  DEMO_SERVICES,
  DEMO_SETTINGS,
} from '@/src/data/demoData';
import { testFirestoreConnection } from '@/src/services/firebase/config';
import { loadPublicCatalog } from '@/src/services/firestore/catalogService';
import { fetchAllAvailability } from '@/src/services/realtime/availabilityService';
import type {
  Category,
  GalleryItem,
  MasterAvailability,
  MasterProfile,
  ReviewItem,
  ServiceItem,
  StudioSettings,
} from '@/src/types';

interface StudioDataContextValue {
  services: ServiceItem[];
  categories: Category[];
  masters: MasterProfile[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  settings: StudioSettings;
  availabilityMap: Record<string, MasterAvailability>;
  availabilitySource: 'rtdb' | 'local';
  isUsingDemoData: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const StudioDataContext = createContext<StudioDataContextValue | null>(null);

export function StudioDataProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<ServiceItem[]>(DEMO_SERVICES);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [masters, setMasters] = useState<MasterProfile[]>(DEMO_MASTERS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEMO_GALLERY);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEMO_REVIEWS);
  const [settings, setSettings] = useState<StudioSettings>(DEMO_SETTINGS);
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, MasterAvailability>>({});
  const [availabilitySource, setAvailabilitySource] = useState<'rtdb' | 'local'>('local');
  const [isUsingDemoData, setIsUsingDemoData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catalog, avail] = await Promise.all([loadPublicCatalog(), fetchAllAvailability()]);
      setServices(catalog.services);
      setCategories(catalog.categories);
      setMasters(catalog.masters);
      setGallery(catalog.gallery);
      setReviews(catalog.reviews);
      setSettings(catalog.settings);
      setIsUsingDemoData(catalog.isUsingDemoData);
      setAvailabilityMap(avail.data);
      setAvailabilitySource(avail.source);
    } catch (err) {
      console.error('Failed to refresh studio data:', err);
      setError('Не удалось обновить каталог.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refresh();
  }, [refresh]);

  return (
    <StudioDataContext.Provider
      value={{
        services,
        categories,
        masters,
        gallery,
        reviews,
        settings,
        availabilityMap,
        availabilitySource,
        isUsingDemoData,
        loading,
        error,
        refresh,
      }}
    >
      {children}
    </StudioDataContext.Provider>
  );
}

export function useStudioData(): StudioDataContextValue {
  const ctx = useContext(StudioDataContext);
  if (!ctx) {
    throw new Error('useStudioData must be used within StudioDataProvider');
  }
  return ctx;
}
