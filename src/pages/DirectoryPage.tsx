import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, RotateCcw } from 'lucide-react';
import { fetchPublicDirectory } from '../lib/alumniService';
import type { AlumniPublic, AppRoute } from '../types/alumni';
import { AlumniAvatar } from '../components/AlumniAvatar';

interface DirectoryPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function DirectoryPage({ onNavigate }: DirectoryPageProps) {
  const [alumni, setAlumni] = useState<AlumniPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [universityFilter, setUniversityFilter] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicDirectory()
      .then((rows) => {
        if (!active) return;
        setAlumni(rows);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Gagal memuat direktori alumni. Silakan muat ulang halaman.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableYears = useMemo(
    () =>
      Array.from(new Set(alumni.map((a) => a.graduationYear))).sort((a, b) => b - a),
    [alumni],
  );

  const availableUniversities = useMemo(
    () =>
      Array.from(
        new Set(
          alumni
            .map((a) => a.university.trim())
            .filter((u) => u.length > 0),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [alumni],
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return alumni.filter((item) => {
      if (q && !item.fullName.toLowerCase().includes(q) && !item.alumniCode.toLowerCase().includes(q)) {
        return false;
      }
      if (yearFilter && String(item.graduationYear) !== yearFilter) {
        return false;
      }
      if (universityFilter && item.university.trim() !== universityFilter) {
        return false;
      }
      return true;
    });
  }, [alumni, searchTerm, yearFilter, universityFilter]);

  const hasFilters = Boolean(searchTerm || yearFilter || universityFilter);

  const clearFilters = () => {
    setSearchTerm('');
    setYearFilter('');
    setUniversityFilter('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-stone-200 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1.5">
            Database Publik
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0B3D2E]">
            Direktori Alumni Miftahul Ihsan
          </h1>
          <p className="text-sm text-stone-600 mt-2 max-w-2xl">
            Menampilkan profil alumni yang telah diverifikasi pengurus dan menyetujui publikasi.
            Data sensitif (tanggal lahir, alamat lengkap, dan WhatsApp) dilindungi dan hanya dapat
            diakses admin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'register' })}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Daftar Sebagai Alumni
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama alumni atau ID registrasi..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter tahun kelulusan"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E]"
            >
              <option value="">Semua Tahun Lulus</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  Angkatan {y}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex gap-2">
            <select
              value={universityFilter}
              onChange={(e) => setUniversityFilter(e.target.value)}
              aria-label="Filter perguruan tinggi"
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/25 focus:border-[#0B3D2E]"
            >
              <option value="">Semua Perguruan Tinggi</option>
              {availableUniversities.map((uni) => (
                <option key={uni} value={uni}>
                  {uni}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Reset filter"
                className="inline-flex items-center justify-center px-3 py-2.5 text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500">
          <span className="tabular-nums">
            Menampilkan <strong className="text-[#0B3D2E]">{filtered.length}</strong> dari{' '}
            {alumni.length} profil alumni terverifikasi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Informasi pribadi tidak ditampilkan kepada publik
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-100">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-stone-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-48 bg-stone-200 rounded" />
                <div className="h-3 w-72 bg-stone-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#0B3D2E] mb-2">
            {alumni.length === 0 ? 'Belum Ada Data Alumni Publik' : 'Tidak Ada Hasil yang Cocok'}
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto mb-6">
            {alumni.length === 0
              ? 'Saat ini belum ada profil alumni yang terverifikasi dan dipublikasikan. Silakan daftar melalui formulir registrasi atau masuk sebagai admin untuk memverifikasi data.'
              : 'Coba ubah kata kunci pencarian atau hapus filter tahun kelulusan dan perguruan tinggi.'}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="px-5 py-2.5 text-sm font-semibold text-[#0B3D2E] border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Reset Pencarian & Filter
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'register' })}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer"
            >
              Daftar Sekarang
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-stone-200 text-xs font-semibold text-stone-600">
                    <th className="py-3.5 px-5">Nama Alumni</th>
                    <th className="py-3.5 px-4 text-center">Lulus Pondok</th>
                    <th className="py-3.5 px-4">Pendidikan</th>
                    <th className="py-3.5 px-4">Program Studi</th>
                    <th className="py-3.5 px-4">Perguruan Tinggi</th>
                    <th className="py-3.5 px-4 text-center">Tahun PT</th>
                    <th className="py-3.5 px-5 text-right">Profil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => onNavigate({ page: 'detail', id: item.id })}
                      className="hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <AlumniAvatar name={item.fullName} photoUrl={item.photoUrl} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0B3D2E] truncate max-w-[210px]">
                              {item.fullName}
                            </p>
                            <p className="text-xs font-mono text-stone-400 tabular-nums">
                              {item.alumniCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-stone-700 tabular-nums">
                        {item.graduationYear}
                      </td>
                      <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                        {item.lastEducation}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        <span className="truncate block max-w-[180px]">{item.major || '-'}</span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-700">
                        <span className="truncate block max-w-[220px]">
                          {item.university || '-'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
                        {item.universityEntryYear
                          ? item.universityGradYear
                            ? `${item.universityEntryYear} – ${item.universityGradYear}`
                            : `${item.universityEntryYear} – Aktif`
                          : '-'}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B3D2E] hover:text-[#047857]">
                          Detail
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ page: 'detail', id: item.id })}
                className="w-full text-left bg-white border border-stone-200 rounded-xl p-4 hover:border-[#B68B2E] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 mb-3">
                  <AlumniAvatar name={item.fullName} photoUrl={item.photoUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[#0B3D2E] truncate">
                      {item.fullName}
                    </p>
                    <p className="text-xs text-stone-500 font-mono tabular-nums">
                      Angkatan {item.graduationYear} · {item.alumniCode}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-stone-600 space-y-1 border-t border-stone-100 pt-2.5">
                  <p>
                    <span className="text-stone-400">Pendidikan:</span>{' '}
                    <span className="font-medium text-stone-800">{item.lastEducation}</span>
                  </p>
                  {item.university && (
                    <p>
                      <span className="text-stone-400">Kampus:</span> {item.university}
                    </p>
                  )}
                  {item.major && (
                    <p>
                      <span className="text-stone-400">Prodi:</span> {item.major}
                    </p>
                  )}
                  {item.universityEntryYear > 0 && (
                    <p className="tabular-nums">
                      <span className="text-stone-400">Periode PT:</span> {item.universityEntryYear}
                      {item.universityGradYear ? ` – ${item.universityGradYear}` : ' – Aktif'}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
