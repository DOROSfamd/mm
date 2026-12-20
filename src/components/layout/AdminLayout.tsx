import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Scissors,
  Settings,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Обзор', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Записи', icon: ClipboardList },
  { to: '/admin/calendar', label: 'Календарь', icon: Calendar },
  { to: '/admin/clients', label: 'Клиенты (локально)', icon: Users },
  { to: '/admin/services', label: 'Услуги и категории', icon: Scissors },
  { to: '/admin/masters', label: 'Мастера и график', icon: UserCheck },
  { to: '/admin/gallery', label: 'Галерея и отзывы', icon: Image },
  { to: '/admin/quick-replies', label: 'Быстрые ответы', icon: MessageSquareText },
  { to: '/admin/settings', label: 'Настройки', icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { settings } = useStudioData();
  const { storageError, clearStorageError } = useAdminCrm();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F2EE] text-[#453532] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col bg-white border-r border-[#E0D5CE] sticky top-0 h-screen">
        <div className="h-[72px] px-5 flex items-center border-b border-[#EAE2DC]">
          <Link to="/admin">
            <BrandLogo logoUrl={settings.logoUrl} compact />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#453532] text-white'
                      : 'text-[#5C4E4A] hover:bg-[#FAF7F4] hover:text-[#453532]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EAE2DC] space-y-3">
          <div className="text-xs text-[#706460]">
            <p className="font-semibold text-[#453532] truncate">{user?.email}</p>
            <p>Владелец студии</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-[#E0D5CE] text-xs font-medium text-[#453532] hover:bg-[#FAF7F4]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Сайт
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 border border-[#E0D5CE] text-xs font-medium text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Выход
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-white border-b border-[#E0D5CE] px-4 flex items-center justify-between">
        <Link to="/admin">
          <BrandLogo logoUrl={settings.logoUrl} compact />
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/" className="px-2.5 py-1.5 border border-[#E0D5CE] text-xs font-medium text-[#453532]">
            Сайт
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="h-9 w-9 inline-flex items-center justify-center border border-[#E0D5CE] text-[#453532] cursor-pointer"
            aria-label="Меню панели управления"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 top-14 z-30 bg-white overflow-y-auto px-4 py-5 border-t border-[#E0D5CE] flex flex-col justify-between">
          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 text-sm font-medium ${
                      isActive ? 'bg-[#453532] text-white' : 'text-[#453532] border-b border-[#F0EAE5]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
          <div className="pt-6 mt-6 border-t border-[#E0D5CE] space-y-3">
            <p className="text-xs text-[#706460]">{user?.email}</p>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="w-full py-2.5 border border-[#E0D5CE] text-sm font-medium text-[#9E2A2B] cursor-pointer"
            >
              Выйти из панели
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {storageError && (
          <div className="bg-[#FDECEC] border-b border-[#F3C6C6] px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#9E2A2B]">
            <span>{storageError}</span>
            <button type="button" onClick={clearStorageError} className="underline cursor-pointer shrink-0">
              Скрыть
            </button>
          </div>
        )}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto pb-20 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white border-t border-[#E0D5CE] grid grid-cols-5">
        {[
          { to: '/admin', label: 'Обзор', icon: LayoutDashboard, end: true },
          { to: '/admin/bookings', label: 'Записи', icon: ClipboardList },
          { to: '/admin/calendar', label: 'График', icon: Calendar },
          { to: '/admin/clients', label: 'Клиенты', icon: Users },
          { to: '/admin/services', label: 'Услуги', icon: Scissors },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  isActive ? 'text-[#453532] bg-[#FAF7F4]' : 'text-[#706460]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
