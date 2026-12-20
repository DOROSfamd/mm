import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  getLastBackupAt,
  loadLocalBookings,
  loadLocalClients,
  loadQuickReplies,
  saveLocalBookings,
  saveLocalClients,
  saveQuickReplies,
} from '@/src/services/local-crm/crmStore';
import type { LocalBooking, LocalClient, QuickReplyTemplate } from '@/src/types';

interface AdminCrmContextValue {
  clients: LocalClient[];
  bookings: LocalBooking[];
  quickReplies: QuickReplyTemplate[];
  lastBackupAt: string | null;
  storageError: string | null;
  clearStorageError: () => void;
  setClientsList: (next: LocalClient[]) => boolean;
  setBookingsList: (next: LocalBooking[]) => boolean;
  setQuickRepliesList: (next: QuickReplyTemplate[]) => boolean;
  reloadFromStorage: () => void;
}

const AdminCrmContext = createContext<AdminCrmContextValue | null>(null);

export function AdminCrmProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<LocalClient[]>(() => loadLocalClients());
  const [bookings, setBookings] = useState<LocalBooking[]>(() => loadLocalBookings());
  const [quickReplies, setQuickReplies] = useState<QuickReplyTemplate[]>(() => loadQuickReplies());
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => getLastBackupAt());
  const [storageError, setStorageError] = useState<string | null>(null);

  const reloadFromStorage = useCallback(() => {
    setClients(loadLocalClients());
    setBookings(loadLocalBookings());
    setQuickReplies(loadQuickReplies());
    setLastBackupAt(getLastBackupAt());
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith('mijmary_crm_')) {
        reloadFromStorage();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [reloadFromStorage]);

  const setClientsList = useCallback((next: LocalClient[]): boolean => {
    try {
      saveLocalClients(next);
      setClients(next);
      setStorageError(null);
      return true;
    } catch (err) {
      setStorageError(err instanceof Error ? err.message : 'Ошибка сохранения клиентов.');
      return false;
    }
  }, []);

  const setBookingsList = useCallback((next: LocalBooking[]): boolean => {
    try {
      saveLocalBookings(next);
      setBookings(next);
      setStorageError(null);
      return true;
    } catch (err) {
      setStorageError(err instanceof Error ? err.message : 'Ошибка сохранения записей.');
      return false;
    }
  }, []);

  const setQuickRepliesList = useCallback((next: QuickReplyTemplate[]): boolean => {
    try {
      saveQuickReplies(next);
      setQuickReplies(next);
      setStorageError(null);
      return true;
    } catch (err) {
      setStorageError(err instanceof Error ? err.message : 'Ошибка сохранения шаблонов.');
      return false;
    }
  }, []);

  return (
    <AdminCrmContext.Provider
      value={{
        clients,
        bookings,
        quickReplies,
        lastBackupAt,
        storageError,
        clearStorageError: () => setStorageError(null),
        setClientsList,
        setBookingsList,
        setQuickRepliesList,
        reloadFromStorage,
      }}
    >
      {children}
    </AdminCrmContext.Provider>
  );
}

export function useAdminCrm(): AdminCrmContextValue {
  const ctx = useContext(AdminCrmContext);
  if (!ctx) {
    throw new Error('useAdminCrm must be used within AdminCrmProvider');
  }
  return ctx;
}
