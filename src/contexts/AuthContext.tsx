import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { auth } from '@/src/services/firebase/config';
import { getFriendlyFirebaseError } from '@/src/services/firebase/errorHandler';
import { AUTHORIZED_OWNER_EMAIL } from '@/src/utils/validators';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isOwner: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isVerifiedOwner(user: User | null): boolean {
  if (!user || !user.email) return false;
  return user.email.toLowerCase() === AUTHORIZED_OWNER_EMAIL.toLowerCase() && user.emailVerified;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loginWithEmail = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    if (!auth) {
      setAuthError('Firebase Authentication не настроен.');
      return false;
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!isVerifiedOwner(cred.user)) {
        await signOut(auth);
        setAuthError(
          `Доступ разрешён только подтверждённому владельцу (${AUTHORIZED_OWNER_EMAIL}). Проверьте верификацию email в Firebase Console.`,
        );
        return false;
      }
      return true;
    } catch (error) {
      setAuthError(getFriendlyFirebaseError(error));
      return false;
    }
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    if (!auth) {
      setAuthError('Firebase Authentication не настроен.');
      return false;
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      if (!isVerifiedOwner(cred.user)) {
        await signOut(auth);
        setAuthError(
          `Вы вошли как ${cred.user.email || 'неизвестный аккаунт'}, но доступ к панели открыт только для ${AUTHORIZED_OWNER_EMAIL} с подтверждённым email.`,
        );
        return false;
      }
      return true;
    } catch (error) {
      setAuthError(getFriendlyFirebaseError(error));
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isOwner: isVerifiedOwner(user),
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithEmail,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
