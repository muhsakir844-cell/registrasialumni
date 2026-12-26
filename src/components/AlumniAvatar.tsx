import { useState } from 'react';
import { getInitials, isSafeImageUrl } from '../lib/validation';

interface AlumniAvatarProps {
  name: string;
  photoUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<AlumniAvatarProps['size']>, string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-20 h-20 text-xl',
  xl: 'w-28 h-28 text-2xl',
};

export function AlumniAvatar({ name, photoUrl, size = 'md' }: AlumniAvatarProps) {
  const [failed, setFailed] = useState(false);
  const canShowImg = !failed && isSafeImageUrl(photoUrl);

  if (canShowImg && photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={`Foto profil ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover object-center shrink-0 border border-[#B68B2E]/35 bg-[#F1EFEA]`}
      />
    );
  }

  return (
    <div
      aria-label={`Inisial ${name}`}
      className={`${SIZE_CLASSES[size]} rounded-full shrink-0 bg-[#0B3D2E] text-[#DFC06B] border border-[#B68B2E]/40 flex items-center justify-center font-display font-semibold tracking-wide`}
    >
      {getInitials(name)}
    </div>
  );
}
