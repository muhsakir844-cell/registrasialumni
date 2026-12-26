import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';
import { fetchPublicAlumniDetail } from '../lib/alumniService';
import {
  ASSETS,
  type AlumniPublic,
  type AppRoute,
  type EducationHistoryRecord,
} from '../types/alumni';
import { AlumniAvatar } from '../components/AlumniAvatar';

interface DetailPageProps {
  alumniId: string;
  onNavigate: (route: AppRoute) => void;
}

export function DetailPage({ alumniId, onNavigate }: DetailPageProps) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<AlumniPublic | null>(null);
  const [educations, setEducations] = useState<EducationHistoryRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');

    fetchPublicAlumniDetail(alumniId)
      .then((res) => {
        if (!active) return;
        setProfile(res.profile);
        setEducations(res.educations);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Profil ini bersifat privat, belum diverifikasi, atau tidak ditemukan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [alumniId]);

  const profileUrl = `${window.location.origin}/?page=profil&id=${encodeURIComponent(alumniId)}`;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-stone-200 rounded-xl p-10 animate-pulse space-y-6">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 rounded-full bg-stone-200" />
            <div className="space-y-2.5 flex-1">
              <div className="h-6 w-56 bg-stone-200 rounded" />
              <div className="h-4 w-36 bg-stone-100 rounded" />
            </div>
          </div>
          <div className="h-32 bg-stone-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (errorMsg || !profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-stone-200 rounded-xl p-8">
          <h1 className="font-display text-3xl font-semibold text-[#0B3D2E] mb-3">
            Profil Tidak Tersedia
          </h1>
          <p className="text-sm text-stone-600 mb-6">
            {errorMsg || 'Data alumni tidak ditemukan atau pemilik profil membatasi publikasi.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'directory' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Direktori
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'directory' })}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#0B3D2E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Direktori Alumni
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B3D2E] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#B68B2E]" />
          Cetak Kartu / Profil Alumni
        </button>
      </div>

      {/* Printable Official Profile Card */}
      <article className="print-card bg-white border border-stone-200 rounded-2xl overflow-hidden">
        {/* Institutional Header Ribbon */}
        <div className="bg-[#0B3D2E] px-6 sm:px-10 py-6 flex items-center justify-between gap-4 islamic-lattice">
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.logo}
              alt="Logo Pondok Pesantren Miftahul Ihsan"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-[#DFC06B]/60 shrink-0"
            />
            <div>
              <p className="text-xs font-medium tracking-wider text-[#DFC06B] uppercase">
                Kartu Profil Alumni Resmi
              </p>
              <h2 className="font-display text-2xl font-semibold text-white">
                Pondok Pesantren Miftahul Ihsan
              </h2>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-[11px] text-stone-300">ID Alumni</p>
            <p className="font-mono text-sm font-medium text-[#DFC06B] tabular-nums">
              {profile.alumniCode}
            </p>
          </div>
        </div>

        {/* Profile Body */}
        <div className="p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-stone-200">
            <AlumniAvatar name={profile.fullName} photoUrl={profile.photoUrl} size="xl" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-mono text-stone-500 tabular-nums mb-1 sm:hidden">
                ID: {profile.alumniCode}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3D2E] leading-tight">
                {profile.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-sm text-stone-600">
                <span className="tabular-nums">Angkatan {profile.graduationYear}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.lastEducation}</span>
                {profile.currentJob && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.currentJob}</span>
                  </>
                )}
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-800 mt-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                Profil terverifikasi pengurus pesantren
              </p>
            </div>
            <div className="shrink-0 p-2 bg-[#FAF9F6] border border-stone-200 rounded-lg hidden sm:block">
              <QRCodeSVG value={profileUrl} size={76} fgColor="#0B3D2E" bgColor="#FAF9F6" />
            </div>
          </div>

          {/* Academic Details Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 py-8 border-b border-stone-200 text-sm">
            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">
                Tahun Lulus Pondok Pesantren
              </dt>
              <dd className="text-base font-semibold text-[#0B3D2E] font-mono tabular-nums">
                {profile.graduationYear}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">Pendidikan Terakhir</dt>
              <dd className="text-base font-medium text-[#14201B]">{profile.lastEducation}</dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">Perguruan Tinggi</dt>
              <dd className="text-base font-medium text-[#14201B]">
                {profile.university || 'Tidak dicantumkan'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">Program Studi</dt>
              <dd className="text-base font-medium text-[#14201B]">
                {profile.major || 'Tidak dicantumkan'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">
                Tahun Masuk / Lulus Perguruan Tinggi
              </dt>
              <dd className="text-base font-medium text-[#14201B] font-mono tabular-nums">
                {profile.universityEntryYear
                  ? profile.universityGradYear
                    ? `${profile.universityEntryYear} – ${profile.universityGradYear}`
                    : `${profile.universityEntryYear} – Sedang Menempuh`
                  : '-'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-500 mb-1">Pekerjaan Saat Ini</dt>
              <dd className="text-base font-medium text-[#14201B]">
                {profile.currentJob || '-'}
              </dd>
            </div>
          </dl>

          {/* Linked Education History */}
          {educations.length > 0 && (
            <div className="pt-8">
              <h3 className="font-display text-2xl font-semibold text-[#0B3D2E] mb-4">
                Riwayat Pendidikan Tercatat
              </h3>
              <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl bg-[#FAF9F6]/60">
                {educations.map((edu) => (
                  <div
                    key={edu.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#0B3D2E]">{edu.level}</p>
                      <p className="text-stone-600">
                        {edu.institution || 'Institusi tidak dicantumkan'}
                        {edu.major ? ` · ${edu.major}` : ''}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-stone-500 tabular-nums whitespace-nowrap">
                      {edu.entryYear
                        ? edu.gradYear
                          ? `${edu.entryYear} – ${edu.gradYear}`
                          : `${edu.entryYear} – Aktif`
                        : '—'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-stone-400 mt-8 pt-4 border-t border-stone-100">
            Catatan privasi: Sesuai kebijakan perlindungan data Pondok Pesantren Miftahul Ihsan,
            informasi sensitif seperti tanggal lahir, alamat lengkap, dan nomor WhatsApp tidak
            ditampilkan pada halaman publik.
          </p>
        </div>
      </article>
    </div>
  );
}
