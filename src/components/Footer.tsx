import { QrCode, Share2 } from 'lucide-react';
import { ASSETS, type AppRoute } from '../types/alumni';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQr: () => void;
}

export function Footer({ onNavigate, onOpenQr }: FooterProps) {
  const shareUrl = `${window.location.origin}/?page=registrasi`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(
    `Assalamu'alaikum Wr. Wb. Yuk daftarkan diri di Portal Alumni Pondok Pesantren Miftahul Ihsan:\n${shareUrl}`,
  )}`;

  return (
    <footer className="no-print border-t border-stone-200 bg-[#0B3D2E] text-stone-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={ASSETS.logo}
                alt="Logo Pondok Pesantren Miftahul Ihsan"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover border border-[#DFC06B]/50"
              />
              <div>
                <h3 className="font-display text-2xl font-semibold text-white leading-tight">
                  Pondok Pesantren Miftahul Ihsan
                </h3>
                <p className="text-xs text-[#DFC06B] tracking-wide">
                  Portal & Database Alumni Resmi
                </p>
              </div>
            </div>
            <p className="text-sm text-stone-300/90 leading-relaxed max-w-md">
              Menghubungkan silaturahmi, menguatkan ukhuwah, dan membangun masa depan bersama
              seluruh alumni Pondok Pesantren Miftahul Ihsan lintas angkatan.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold tracking-wider text-[#DFC06B] uppercase mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'directory' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Direktori Alumni
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'register' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Formulir Registrasi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'admin' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Dashboard Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold tracking-wider text-[#DFC06B] uppercase mb-4">
              Bagikan Portal
            </h4>
            <p className="text-sm text-stone-300/90 mb-4">
              Bantu sebarkan tautan registrasi kepada sesama alumni agar jaringan silaturahmi
              semakin erat dan terdata dengan baik.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0B3D2E] bg-[#DFC06B] rounded-lg hover:bg-[#e7cc7e] transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                Bagikan WhatsApp
              </a>
              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white border border-white/25 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                QR Code
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} Pondok Pesantren Miftahul Ihsan. Seluruh hak cipta dilindungi.</p>
          <p>Data pribadi alumni dilindungi dan hanya diakses pengurus berwenang.</p>
        </div>
      </div>
    </footer>
  );
}
