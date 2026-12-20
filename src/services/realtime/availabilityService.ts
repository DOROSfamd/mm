import { get, ref, serverTimestamp, set } from 'firebase/database';
import { rtdb, isRtdbConfigured } from '@/src/services/firebase/config';
import type { MasterAvailability } from '@/src/types';
import { DEFAULT_AVAILABILITY } from '@/src/data/demoData';

const LOCAL_AVAIL_KEY = 'mijmary_local_availability_v1';

function readLocalAvailability(): Record<string, MasterAvailability> {
  try {
    const raw = localStorage.getItem(LOCAL_AVAIL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, MasterAvailability>) : {};
  } catch {
    return {};
  }
}

function writeLocalAvailability(map: Record<string, MasterAvailability>): void {
  try {
    localStorage.setItem(LOCAL_AVAIL_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors for optional local cache
  }
}

export async function fetchAllAvailability(): Promise<{
  data: Record<string, MasterAvailability>;
  source: 'rtdb' | 'local';
}> {
  if (isRtdbConfigured && rtdb) {
    try {
      const snap = await get(ref(rtdb, 'availability/specialists'));
      if (snap.exists()) {
        const val = snap.val() as Record<string, MasterAvailability>;
        return { data: val, source: 'rtdb' };
      }
      return { data: {}, source: 'rtdb' };
    } catch (err) {
      console.warn('RTDB availability read failed, falling back to local cache:', err);
    }
  }
  return { data: readLocalAvailability(), source: 'local' };
}

export async function saveSpecialistAvailability(
  masterId: string,
  availability: MasterAvailability,
): Promise<{ savedTo: 'rtdb' | 'local' }> {
  const safeId = masterId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) throw new Error('Invalid specialist ID');

  const localMap = readLocalAvailability();
  localMap[safeId] = { ...availability, updatedAt: Date.now() };
  writeLocalAvailability(localMap);

  if (isRtdbConfigured && rtdb) {
    await set(ref(rtdb, `availability/specialists/${safeId}`), {
      workingHours: availability.workingHours,
      daysOff: availability.daysOff,
      unavailablePeriods: availability.unavailablePeriods,
      updatedAt: serverTimestamp(),
    });
    return { savedTo: 'rtdb' };
  }

  return { savedTo: 'local' };
}

export function resolveAvailability(
  masterId: string,
  map: Record<string, MasterAvailability>,
): MasterAvailability {
  return map[masterId] ?? DEFAULT_AVAILABILITY;
}
