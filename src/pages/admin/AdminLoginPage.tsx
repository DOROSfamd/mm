import { useState } from 'react';
import { Eye, EyeOff, Lock, ArrowLeft } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { useAuth } from '@/src/contexts/AuthContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { AUTHORIZED_OWNER_EMAIL } from '@/src/utils/validators';

export function AdminLoginPage() {
  const { isOwner, authReady, authError, clearAuthError, loginWithEmail, loginWithGoogle } = useAuth();
  const { settings } = useStudioData();
  const navigate = useNavigate();

  const [email, setEmail] = useState(AUTHORIZED_OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  if (authReady && isOwner) {
    return <Navigate to="/admin" replace />;
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const ok = await loginWithEmail(email, password);
      if (ok) navigate('/admin', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setBusy(true);
    try {
      const ok = await loginWithGoogle();
      if (ok) navigate('/admin', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F0EB] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-[440px] mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#706460] hover:text-[#453532] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          На сайт MijMary Rose
        </Link>

        <div className="bg-white border border-[#E0D5CE] p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-7">
            <BrandLogo logoUrl={settings.logoUrl} />
            <h1 className="mt-5 font-display text-3xl font-medium text-[#453532]">
              Вход в Control Center
            </h1>
            <p className="mt-1.5 text-xs text-[#706460] leading-relaxed">
              Доступ открыт только подтверждённому владельцу (<span className="font-medium">{AUTHORIZED_OWNER_EMAIL}</span>). Публичная регистрация отключена.
            </p>
          </div>

          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#453532] mb-1.5">
                Email владельца
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearAuthError();
                }}
                className="w-full h-11 px-3.5 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] focus:border-[#967334] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#453532] mb-1.5">
                Пароль
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearAuthError();
                  }}
                  className="w-full h-11 pl-3.5 pr-11 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] focus:border-[#967334] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-0 h-11 w-11 inline-flex items-center justify-center text-[#706460] hover:text-[#453532] cursor-pointer"
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs leading-relaxed text-[#9E2A2B] bg-[#FDECEC] border border-[#F3C6C6] px-3.5 py-2.5" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[#D6B170]" />
              {busy ? 'Проверка…' : 'Войти по email'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[#706460]">
            <span className="flex-1 h-px bg-[#EAE2DC]" />
            <span>или</span>
            <span className="flex-1 h-px bg-[#EAE2DC]" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogleLogin()}
            className="w-full h-11 inline-flex items-center justify-center gap-2 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#FAF7F4] disabled:opacity-60 transition-colors cursor-pointer"
          >
            Войти через Google
          </button>

          <p className="mt-5 text-[11px] text-[#706460] text-center leading-relaxed">
            Для входа по паролю предварительно включите провайдер Email/Password и подтвердите аккаунт в Firebase Console.
          </p>
        </div>
      </div>
    </div>
  );
}
