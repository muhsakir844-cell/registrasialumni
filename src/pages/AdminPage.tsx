import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle,
  Clock,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  LogOut,
  Pencil,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { auth, logOutUser, signInWithGoogle } from '../lib/firebase';
import {
  adminDeleteAlumni,
  adminExportDatabaseBackupJson,
  adminUpdateAlumni,
  adminUpdateVerificationStatus,
  checkIsAdmin,
  ensureBootstrapAdminDoc,
  fetchAllAlumniForAdmin,
} from '../lib/alumniService';
import { seedSampleAlumniForAdmin } from '../lib/sampleData';
import { exportAlumniToExcel, exportAlumniToPdf } from '../lib/exportUtils';
import {
  ASSETS,
  HIGHER_EDUCATION_LEVELS,
  STATUS_LABELS,
  type AdminAlumniFull,
  type AlumniRegistrationInput,
  type VerificationStatus,
} from '../types/alumni';
import { AlumniAvatar } from '../components/AlumniAvatar';
import { AdminEditModal } from '../components/AdminEditModal';

export function AdminPage() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [alumni, setAlumni] = useState<AdminAlumniFull[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all');
  const [yearFilter, setYearFilter] = useState('');

  const [modalState, setModalState] = useState<{
    mode: 'view' | 'edit';
    item: AdminAlumniFull;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminAlumniFull | null>(null);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const rows = await fetchAllAlumniForAdmin();
      setAlumni(rows);
    } catch {
      setFeedback({ type: 'err', text: 'Gagal memuat database alumni. Pastikan hak akses admin aktif.' });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError('');
      if (currentUser) {
        const adminOk = await checkIsAdmin(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified,
        );
        setIsAdmin(adminOk);
        if (adminOk) {
          await ensureBootstrapAdminDoc();
          await loadData();
        }
      } else {
        setIsAdmin(false);
        setAlumni([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadData]);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Login dibatalkan atau gagal diproses. Silakan coba kembali.');
    }
  };

  const handleVerifyAction = async (item: AdminAlumniFull, status: VerificationStatus) => {
    setBusyAction(true);
    try {
      await adminUpdateVerificationStatus(item.id, status, item.verificationNote || '', alumni);
      await loadData();
      showNotice(
        'ok',
        `Status verifikasi ${item.fullName} diperbarui menjadi ${STATUS_LABELS[status]}.`,
      );
    } catch {
      showNotice('err', 'Gagal memperbarui status verifikasi.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveEdit = async (
    alumniId: string,
    payload: AlumniRegistrationInput & {
      verificationStatus: VerificationStatus;
      verificationNote: string;
    },
  ) => {
    await adminUpdateAlumni(alumniId, payload, alumni);
    await loadData();
    showNotice('ok', 'Data alumni berhasil diperbarui.');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyAction(true);
    try {
      await adminDeleteAlumni(deleteTarget, alumni);
      setDeleteTarget(null);
      await loadData();
      showNotice('ok', `Data ${deleteTarget.fullName} telah dihapus dari database.`);
    } catch {
      showNotice('err', 'Gagal menghapus data alumni.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSeedSample = async () => {
    setBusyAction(true);
    try {
      const count = await seedSampleAlumniForAdmin();
      await loadData();
      showNotice('ok', `${count} data contoh alumni berhasil dimuat dan statistik diperbarui.`);
    } catch {
      showNotice('err', 'Gagal memuat data contoh.');
    } finally {
      setBusyAction(false);
    }
  };

  // Filtered rows
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return alumni.filter((a) => {
      if (statusFilter !== 'all' && a.verificationStatus !== statusFilter) return false;
      if (yearFilter && String(a.graduationYear) !== yearFilter) return false;
      if (q) {
        const hit =
          a.fullName.toLowerCase().includes(q) ||
          a.alumniCode.toLowerCase().includes(q) ||
          a.university.toLowerCase().includes(q) ||
          (a.privateData?.whatsapp || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [alumni, searchTerm, statusFilter, yearFilter]);

  const stats = useMemo(() => {
    const verified = alumni.filter((a) => a.verificationStatus === 'verified').length;
    const pending = alumni.filter((a) => a.verificationStatus === 'pending').length;
    const rejected = alumni.filter((a) => a.verificationStatus === 'rejected').length;
    const higherEd = alumni.filter((a) => HIGHER_EDUCATION_LEVELS.includes(a.lastEducation)).length;
    return { total: alumni.length, verified, pending, rejected, higherEd };
  }, [alumni]);

  const availableYears = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.graduationYear))).sort((a, b) => b - a),
    [alumni],
  );

  const yearChartData = useMemo(() => {
    const map = new Map<number, number>();
    alumni.forEach((a) => {
      map.set(a.graduationYear, (map.get(a.graduationYear) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => a.year - b.year);
  }, [alumni]);

  const educationStats = useMemo(() => {
    const map = new Map<string, number>();
    alumni.forEach((a) => {
      map.set(a.lastEducation, (map.get(a.lastEducation) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [alumni]);

  const topUniversities = useMemo(() => {
    const map = new Map<string, number>();
    alumni.forEach((a) => {
      const uni = a.university.trim();
      if (!uni) return;
      map.set(uni, (map.get(uni) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [alumni]);

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm text-stone-500">
        Memeriksa sesi autentikasi pengurus...
      </div>
    );
  }

  // Login Gate
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center">
          <img
            src={ASSETS.logo}
            alt="Logo Pondok Pesantren Miftahul Ihsan"
            referrerPolicy="no-referrer"
            className="w-16 h-16 mx-auto mb-4 rounded-full object-cover border border-[#B68B2E]/45"
          />
          <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1">
            Akses Terbatas Pengurus
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0B3D2E] mb-2">
            Login Dashboard Admin
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed mb-6">
            Masuk menggunakan akun Google pengurus Pondok Pesantren Miftahul Ihsan yang telah
            diotorisasi untuk mengelola data dan verifikasi alumni.
          </p>

          {authError && (
            <div className="mb-4 px-3 py-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer"
          >
            Masuk dengan Google
          </button>
        </div>
      </div>
    );
  }

  // Unauthorized Signed-In User Gate
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#0B3D2E] mb-2">
            Akses Tidak Diizinkan
          </h1>
          <p className="text-sm text-stone-600 mb-6">
            Akun <strong>{user.email}</strong> tidak terdaftar sebagai administrator Pondok
            Pesantren Miftahul Ihsan.
          </p>
          <button
            type="button"
            onClick={() => logOutUser()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B3D2E] border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar & Ganti Akun
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B68B2E] uppercase mb-1">
            Panel Pengurus Terotorisasi
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0B3D2E]">
            Dashboard Admin Alumni
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Masuk sebagai <span className="font-medium text-stone-700">{user.email}</span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportAlumniToExcel(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors disabled:opacity-40 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Ekspor Excel
          </button>
          <button
            type="button"
            onClick={() => exportAlumniToPdf(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B3D2E] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Ekspor PDF
          </button>
          <button
            type="button"
            onClick={() => adminExportDatabaseBackupJson(alumni)}
            disabled={alumni.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Backup JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak
          </button>
          <button
            type="button"
            onClick={() => loadData()}
            title="Muat ulang data"
            className="inline-flex items-center justify-center p-2 text-stone-600 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => logOutUser()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 text-sm rounded-lg border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 bg-white border border-stone-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
        <div className="p-5">
          <p className="text-xs text-stone-500">Total Alumni</p>
          <p className="font-display text-3xl font-semibold text-[#0B3D2E] tabular-nums mt-1">
            {stats.total}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-stone-500">Menunggu Verifikasi</p>
          <p className="font-display text-3xl font-semibold text-amber-700 tabular-nums mt-1">
            {stats.pending}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-stone-500">Terverifikasi</p>
          <p className="font-display text-3xl font-semibold text-emerald-700 tabular-nums mt-1">
            {stats.verified}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-stone-500">Ditolak</p>
          <p className="font-display text-3xl font-semibold text-red-700 tabular-nums mt-1">
            {stats.rejected}
          </p>
        </div>
        <div className="p-5 col-span-2 lg:col-span-1">
          <p className="text-xs text-stone-500">Perguruan Tinggi</p>
          <p className="font-display text-3xl font-semibold text-[#0B3D2E] tabular-nums mt-1">
            {stats.higherEd}
          </p>
        </div>
      </div>

      {/* Empty DB Starter Helper */}
      {!loadingData && alumni.length === 0 && (
        <div className="no-print bg-[#FAF9F6] border border-dashed border-[#B68B2E]/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#B68B2E] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-semibold text-sm text-[#0B3D2E]">
                Database Alumni Masih Kosong
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Anda dapat menunggu alumni mendaftar secara mandiri atau memuat 8 data contoh
                untuk mencoba fitur verifikasi, pencarian, dan ekspor Excel/PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busyAction}
            onClick={handleSeedSample}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {busyAction ? 'Memuat...' : 'Muat Data Contoh (8 Alumni)'}
          </button>
        </div>
      )}

      {/* Analytics Row */}
      {alumni.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-5">
            <h2 className="font-display text-xl font-semibold text-[#0B3D2E] mb-4">
              Alumni per Tahun Kelulusan
            </h2>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="year" tick={{ fill: '#57534E', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#57534E', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Jumlah" fill="#0B3D2E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white border border-stone-200 rounded-xl p-5">
            <h2 className="font-display text-xl font-semibold text-[#0B3D2E] mb-4">
              Pendidikan Terakhir
            </h2>
            <ul className="space-y-2.5 text-xs">
              {educationStats.map((row) => (
                <li key={row.name} className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100 last:border-b-0">
                  <span className="text-stone-700 truncate">{row.name}</span>
                  <span className="font-mono font-semibold text-[#0B3D2E] tabular-nums">
                    {row.count}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 bg-white border border-stone-200 rounded-xl p-5">
            <h2 className="font-display text-xl font-semibold text-[#0B3D2E] mb-4">
              Sebaran Perguruan Tinggi
            </h2>
            {topUniversities.length === 0 ? (
              <p className="text-xs text-stone-500">Belum ada data perguruan tinggi.</p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {topUniversities.map((row) => (
                  <li key={row.name} className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100 last:border-b-0">
                    <span className="text-stone-700 truncate">{row.name}</span>
                    <span className="font-mono font-semibold text-[#0B3D2E] tabular-nums">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Management Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="no-print p-4 sm:p-5 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented Status Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#FAF9F6] border border-stone-200 rounded-lg overflow-x-auto">
            {(
              [
                ['all', 'Semua'],
                ['pending', 'Menunggu'],
                ['verified', 'Terverifikasi'],
                ['rejected', 'Ditolak'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === val
                    ? 'bg-white text-[#0B3D2E] shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-[#0B3D2E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, kampus, WA..."
                className="w-full sm:w-60 pl-9 pr-3 py-2 text-xs bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
              />
            </div>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-300 rounded-lg focus:outline-none focus:border-[#0B3D2E]"
            >
              <option value="">Semua Angkatan</option>
              {availableYears.map((y) => (
                <option key={y} value={String(y)}>
                  Angkatan {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-stone-200 text-stone-600 font-semibold">
                <th className="py-3 px-4">Alumni</th>
                <th className="py-3 px-3 text-center">Lulus</th>
                <th className="py-3 px-3">Pendidikan & Kampus</th>
                <th className="py-3 px-3">WhatsApp (Privat)</th>
                <th className="py-3 px-3">Publikasi</th>
                <th className="py-3 px-3">Status</th>
                <th className="no-print py-3 px-4 text-right">Aksi Pengurus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loadingData ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    Memuat data alumni...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    Tidak ada data alumni sesuai filter saat ini.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9F6]/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <AlumniAvatar name={item.fullName} photoUrl={item.photoUrl} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B3D2E] truncate max-w-[180px]">
                            {item.fullName}
                          </p>
                          <p className="font-mono text-[11px] text-stone-400 tabular-nums">
                            {item.alumniCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono tabular-nums text-stone-700">
                      {item.graduationYear}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-stone-800">{item.lastEducation}</p>
                      <p className="text-stone-500 truncate max-w-[190px]">
                        {item.university || '-'}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-stone-700 whitespace-nowrap">
                      {item.privateData?.whatsapp || '-'}
                    </td>
                    <td className="py-3 px-3 text-stone-600 whitespace-nowrap">
                      {item.isPublished ? 'Publik' : 'Privat'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          item.verificationStatus === 'verified'
                            ? 'text-emerald-700'
                            : item.verificationStatus === 'rejected'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {STATUS_LABELS[item.verificationStatus]}
                      </span>
                    </td>
                    <td className="no-print py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        {item.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyAction(item, 'verified')}
                            title="Verifikasi"
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {item.verificationStatus !== 'pending' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyAction(item, 'pending')}
                            title="Tandai Menunggu"
                            className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        )}
                        {item.verificationStatus !== 'rejected' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyAction(item, 'rejected')}
                            title="Tolak"
                            className="p-1.5 text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setModalState({ mode: 'view', item })}
                          title="Lihat detail lengkap"
                          className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalState({ mode: 'edit', item })}
                          title="Edit data"
                          className="p-1.5 text-[#0B3D2E] hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Hapus data"
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View / Edit Modal */}
      {modalState && (
        <AdminEditModal
          alumni={modalState.item}
          mode={modalState.mode}
          onClose={() => setModalState(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-stone-200 rounded-xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl font-semibold text-[#0B3D2E] mb-2">
              Hapus Data Alumni?
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              Data milik <strong>{deleteTarget.fullName}</strong> ({deleteTarget.alumniCode})
              beserta riwayat pendidikan dan informasi pribadinya akan dihapus permanen.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConfirmDelete}
                className="px-5 py-2 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {busyAction ? 'Menghapus...' : 'Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
