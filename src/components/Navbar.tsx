import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ASSETS, type AppRoute } from '../types/alumni';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: Array<{ label: string; target: AppRoute }> = [
  { label: 'Beranda', target: { page: 'home' } },
  { label: 'Direktori', target: { page: 'directory' } },
  { label: 'Registrasi', target: { page: 'register' } },
  { label: 'Admin', target: { page: 'admin' } },
];

export function Navbar({ route, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (target: AppRoute) => {
    if (target.page === 'directory' && route.page === 'detail') return true;
    return route.page === target.page;
  };

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title (Single-line lockup) */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E] rounded-md"
        >
          <img
            src={ASSETS.logo}
            alt="Logo Miftahul Ihsan"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-[#B68B2E]/40 shrink-0"
          />
          <span className="font-display text-xl font-bold tracking-tight text-[#0B3D2E]">
            Miftahul Ihsan
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.target);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#0B3D2E] border-[#B68B2E] font-semibold'
                    : 'text-stone-600 border-transparent hover:text-[#0B3D2E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav({ page: 'register' })}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Daftar Alumni
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu navigasi"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#0B3D2E] rounded-lg hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.target);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B3D2E]/8 text-[#0B3D2E] font-semibold'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
