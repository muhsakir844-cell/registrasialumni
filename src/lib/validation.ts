import { z } from 'zod';
import { EDUCATION_LEVELS, type EducationLevel } from '../types/alumni';

export const alumniRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(120, 'Nama lengkap maksimal 120 karakter.'),
  birthDate: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(val),
      'Format tanggal lahir tidak valid.',
    ),
  address: z.string().trim().max(300, 'Alamat maksimal 300 karakter.'),
  graduationYear: z
    .number({ message: 'Tahun kelulusan harus berupa angka.' })
    .int('Tahun kelulusan harus bilangan bulat.')
    .min(1950, 'Tahun kelulusan minimal 1950.')
    .max(2035, 'Tahun kelulusan maksimal 2035.'),
  lastEducation: z.enum(EDUCATION_LEVELS as [EducationLevel, ...EducationLevel[]]),
  major: z.string().trim().max(120, 'Program studi maksimal 120 karakter.'),
  university: z.string().trim().max(150, 'Nama perguruan tinggi maksimal 150 karakter.'),
  universityEntryYear: z
    .number()
    .int()
    .refine((v) => v === 0 || (v >= 1950 && v <= 2035), 'Tahun masuk tidak valid.'),
  universityGradYear: z
    .number()
    .int()
    .refine((v) => v === 0 || (v >= 1950 && v <= 2035), 'Tahun lulus tidak valid.'),
  whatsapp: z
    .string()
    .trim()
    .max(25, 'Nomor WhatsApp maksimal 25 karakter.')
    .refine(
      (val) => val === '' || /^[0-9+\-\s()]{6,25}$/.test(val),
      'Nomor WhatsApp hanya boleh berisi angka dan simbol +, -, spasi.',
    ),
  currentJob: z.string().trim().max(120, 'Pekerjaan maksimal 120 karakter.'),
  photoUrl: z
    .string()
    .trim()
    .max(60000, 'Ukuran foto terlalu besar setelah dikompresi.')
    .refine(
      (val) =>
        val === '' ||
        val.startsWith('https://') ||
        /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
      'Format foto tidak valid (gunakan JPG, PNG, atau WEBP).',
    ),
  isPublished: z.boolean(),
  dataConsent: z
    .boolean()
    .refine((val) => val === true, 'Anda wajib menyetujui penggunaan data oleh pesantren.'),
});

export function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return (
    url.startsWith('https://') ||
    url.startsWith('/src/assets/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)
  );
}

export async function computeDedupHash(
  fullName: string,
  graduationYear: number,
  birthDate: string,
): Promise<string> {
  const normalized = `${fullName.trim().toLowerCase().replace(/\s+/g, ' ')}|${graduationYear}|${birthDate.trim()}`;
  const data = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateAlumniCode(graduationYear: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randomBytes = new Uint8Array(5);
  crypto.getRandomValues(randomBytes);
  const suffix = Array.from(randomBytes)
    .map((b) => chars[b % chars.length])
    .join('');
  return `MI-${graduationYear}-${suffix}`;
}

export function generateSafeDocId(prefix: string): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const randomBytes = new Uint8Array(12);
  crypto.getRandomValues(randomBytes);
  const suffix = Array.from(randomBytes)
    .map((b) => chars[b % chars.length])
    .join('');
  return `${prefix}_${Date.now()}_${suffix}`;
}

/**
 * Compresses an uploaded image file client-side into a crisp square JPEG data URI
 * strictly under 45KB so it complies with Firestore document size limits.
 */
export async function compressProfilePhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Format file harus berupa JPG, PNG, atau WEBP.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran file maksimal 5 MB.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }
        // Center-crop square
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 52000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 58000) {
          reject(new Error('Foto terlalu detail untuk dikompresi. Gunakan foto lain.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(isoDate)) return '-';
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12) return isoDate;
  return `${d} ${months[m - 1]} ${y}`;
}

export function formatTimestamp(ts?: { seconds: number } | null): string {
  if (!ts?.seconds) return '-';
  const date = new Date(ts.seconds * 1000);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
