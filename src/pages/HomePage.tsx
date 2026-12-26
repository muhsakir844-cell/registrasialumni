import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, QrCode, Share2, ShieldCheck } from 'lucide-react';
import { fetchPublicStatsAndYears } from '../lib/alumniService';
import {
  ASSETS,
  type AlumniPublic,
  type AppRoute,
  type GraduationYearStat,
  type PortalStatsSummary,
} from '../types/alumni';
import { AlumniAvatar } from '../components/AlumniAvatar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQr: () => void;
}

export function HomePage({ onNavigate, onOpenQr }: HomePageProps) {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<PortalStatsSummary>({
    totalRegistered: 0,
    totalVerified: 0,
    totalHigherEd: 0,
    totalUniversities: 0,
  });
  const [years, setYears] = useState<GraduationYearStat[]>([]);
  const [featured, setFeatured] = useState<AlumniPublic[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicStatsAndYears()
      .then((res) => {
        if (!active) return;
        setSummary(res.summary);
        setYears(res.years);
        setFeatured(res.verifiedAlumni.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const shareUrl = `${window.location.origin}/?page=registrasi`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(
    `Assalamu'alaikum Wr. Wb. Mari daftarkan diri Anda di Portal Alumni Pondok Pesantren Miftahul Ihsan:\n${shareUrl}`,
  )}`;

  const higherEdRate =
    summary.totalVerified > 0
      ? Math.round((summary.totalHigherEd / summary.totalVerified) * 100)
      : 0;

  return (
    <div className="bg-[#FAF9F6]">
      {/* Hero Split */}
      <section className="border-b border-stone-200/80 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 px-4 sm:px-6 lg:px-12 py-12 lg:py-20 flex flex-col justify-center">
            <div className="flex items-center gap-3.5 mb-6">
              <img
                src={ASSETS.logo}
                alt="Logo Resmi Pondok Pesantren Miftahul Ihsan"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#B68B2E]/45 shrink-0"
              />
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase">
                  Portal Resmi Alumni
                </p>
                <p className="text-sm font-medium text-[#0B3D2E]">
                  Pondok Pesantren Miftahul Ihsan
                </p>
              </div>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] tracking-tight text-[#0B3D2E] mb-5">
              Selamat Datang di Portal Alumni Miftahul Ihsan
            </h1>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl mb-8">
              Menghubungkan Silaturahmi, Menguatkan Ukhuwah, Membangun Masa Depan. Daftarkan dan
              perbarui profil alumni Anda untuk memperkuat jejaring keluarga besar lintas angkatan.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-7">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'register' })}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Daftar Sebagai Alumni
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'directory' })}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B3D2E] bg-[#FAF9F6] border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                Lihat Data Alumni
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-500 pt-4 border-t border-stone-200/80">
              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-1.5 hover:text-[#0B3D2E] transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-[#B68B2E]" />
                QR Code Pendaftaran
              </button>
              <span aria-hidden="true">·</span>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#0B3D2E] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-[#B68B2E]" />
                Bagikan via WhatsApp
              </a>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Privasi Terlindungi
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[520px] bg-[#0B3D2E]">
            <img
              src={ASSETS.heroCampus}
              alt="Halaman dan Masjid Pondok Pesantren Miftahul Ihsan"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B3D2E]/55 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
              <p className="text-xs font-medium text-[#DFC06B] tracking-wide mb-1">
                Ukhuwah Islamiyah Lintas Generasi
              </p>
              <p className="font-display text-2xl font-medium">
                Jejak Keilmuan & Pengabdian Alumni
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Statistics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-px">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-stone-200 bg-[#FAF9F6] divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
          <div className="py-8 px-4 sm:px-6">
            <p className="text-xs font-medium text-stone-500 mb-2">Total Alumni Terdaftar</p>
            <p className="font-display text-4xl font-semibold text-[#0B3D2E] tabular-nums">
              {loading ? '—' : summary.totalRegistered.toLocaleString('id-ID')}
            </p>
            <p className="text-xs text-stone-500 mt-1">Tercatat dalam basis data resmi</p>
          </div>

          <div className="py-8 px-4 sm:px-6">
            <p className="text-xs font-medium text-stone-500 mb-2">Profil Terverifikasi</p>
            <p className="font-display text-4xl font-semibold text-[#0B3D2E] tabular-nums">
              {loading ? '—' : summary.totalVerified.toLocaleString('id-ID')}
            </p>
            <p className="text-xs text-stone-500 mt-1">Disetujui pengurus pesantren</p>
          </div>

          <div className="py-8 px-4 sm:px-6">
            <p className="text-xs font-medium text-stone-500 mb-2">Lanjut Perguruan Tinggi</p>
            <p className="font-display text-4xl font-semibold text-[#0B3D2E] tabular-nums">
              {loading ? '—' : summary.totalHigherEd.toLocaleString('id-ID')}
            </p>
            <p className="text-xs text-stone-500 mt-1 tabular-nums">
              {summary.totalVerified > 0
                ? `${higherEdRate}% dari alumni terverifikasi`
                : 'Diploma, S1, S2, dan S3'}
            </p>
          </div>

          <div className="py-8 px-4 sm:px-6">
            <p className="text-xs font-medium text-stone-500 mb-2">Sebaran Perguruan Tinggi</p>
            <p className="font-display text-4xl font-semibold text-[#0B3D2E] tabular-nums">
              {loading ? '—' : summary.totalUniversities.toLocaleString('id-ID')}
            </p>
            <p className="text-xs text-stone-500 mt-1">Kampus & institusi pendidikan</p>
          </div>
        </div>
      </section>

      {/* Graduation Year Analytics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1">
                  Statistik Angkatan
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#0B3D2E]">
                  Sebaran Alumni per Tahun Kelulusan
                </h2>
              </div>
              <p className="text-xs text-stone-500 tabular-nums">
                {years.length > 0 ? `${years.length} angkatan tercatat` : 'Menunggu data'}
              </p>
            </div>

            {loading ? (
              <div className="h-72 bg-stone-100 rounded-lg animate-pulse" />
            ) : years.length === 0 ? (
              <div className="h-72 flex flex-col items-center justify-center text-center bg-[#FAF9F6] border border-dashed border-stone-300 rounded-lg px-6">
                <p className="font-display text-2xl text-[#0B3D2E] mb-2">
                  Belum Ada Statistik Terverifikasi
                </p>
                <p className="text-sm text-stone-600 max-w-sm mb-5">
                  Grafik angkatan akan tampil otomatis setelah data alumni diverifikasi oleh
                  pengurus Pondok Pesantren Miftahul Ihsan.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'register' })}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer"
                >
                  Jadilah yang Pertama Mendaftar
                </button>
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={years} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: '#57534E', fontSize: 12 }}
                      axisLine={{ stroke: '#D6D3D1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#57534E', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#D6D3D1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="verifiedCount"
                      name="Alumni Terverifikasi"
                      fill="#0B3D2E"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="higherEdCount"
                      name="Perguruan Tinggi"
                      fill="#B68B2E"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-6 mt-5 pt-4 border-t border-stone-200/80 text-xs text-stone-600">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#0B3D2E]" />
                Alumni Terverifikasi
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#B68B2E]" />
                Melanjutkan ke Perguruan Tinggi
              </span>
            </div>
          </div>

          {/* Right Highlight Image & Editorial Note */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                <img
                  src={ASSETS.libraryHall}
                  alt="Ruang belajar dan perpustakaan Pondok Pesantren Miftahul Ihsan"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium text-[#B68B2E] mb-1">
                  Tradisi Ilmu & Khidmah
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0B3D2E] mb-2">
                  Dari Pesantren Menuju Perguruan Tinggi
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Pendataan pendidikan tinggi membantu pondok memetakan kiprah keilmuan alumni di
                  berbagai universitas dalam dan luar negeri sekaligus membuka peluang bimbingan
                  bagi santri tingkat akhir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Verified Alumni (Only rendered when records exist) */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1">
                Direktori Alumni
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#0B3D2E]">
                Profil Alumni Terverifikasi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'directory' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] hover:text-[#047857] transition-colors cursor-pointer"
            >
              Buka Direktori Lengkap
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ page: 'detail', id: item.id })}
                className="text-left bg-white border border-stone-200 rounded-xl p-5 hover:border-[#B68B2E] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 mb-4">
                  <AlumniAvatar name={item.fullName} photoUrl={item.photoUrl} size="md" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-[#0B3D2E] truncate group-hover:text-[#047857] transition-colors">
                      {item.fullName}
                    </h3>
                    <p className="text-xs text-stone-500 font-mono tabular-nums">
                      Angkatan {item.graduationYear}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-stone-600 space-y-1 border-t border-stone-100 pt-3">
                  <p className="font-medium text-stone-800">{item.lastEducation}</p>
                  <p className="truncate">{item.university || 'Belum mencantumkan kampus'}</p>
                  <p className="text-stone-500 truncate">{item.major || '-'}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Call To Action Fellowship Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-[#0B3D2E] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[260px] bg-[#0F4C3A]">
            <img
              src={ASSETS.alumniGathering}
              alt="Silaturahmi alumni Pondok Pesantren Miftahul Ihsan"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center islamic-lattice">
            <p className="text-xs font-semibold tracking-wider text-[#DFC06B] uppercase mb-2">
              Ajakan Registrasi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight mb-4">
              Mari Lengkapi Data Anda & Perkuat Barisan Alumni
            </h2>
            <p className="text-sm sm:text-base text-stone-200/90 leading-relaxed max-w-xl mb-8">
              Setiap angkatan memiliki peran penting dalam menjaga tradisi keilmuan dan
              silaturahmi. Proses registrasi hanya membutuhkan waktu kurang dari 3 menit dan
              seluruh informasi pribadi Anda dijaga kerahasiaannya.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'register' })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B3D2E] bg-[#DFC06B] rounded-lg hover:bg-[#ebd082] transition-colors whitespace-nowrap cursor-pointer"
              >
                Isi Formulir Registrasi
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenQr}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                Tampilkan QR Code
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
