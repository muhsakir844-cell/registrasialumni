import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Share2, X, Printer } from 'lucide-react';
import { ASSETS } from '../types/alumni';

interface QrShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QrShareModal({ isOpen, onClose }: QrShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const registrationUrl = `${window.location.origin}/?page=registrasi`;
  const shareText = encodeURIComponent(
    `Assalamu'alaikum Wr. Wb. Mari bergabung dan perbarui data Anda di Portal Alumni Pondok Pesantren Miftahul Ihsan:\n${registrationUrl}`,
  );
  const whatsappShareUrl = `https://wa.me/?text=${shareText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(registrationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-[#0B3D2E] rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <img
            src={ASSETS.logo}
            alt="Logo Pondok Pesantren Miftahul Ihsan"
            referrerPolicy="no-referrer"
            className="w-14 h-14 mx-auto mb-3 rounded-full object-cover border border-[#B68B2E]/40"
          />
          <h2 className="font-display text-2xl font-semibold text-[#0B3D2E]">
            QR Code Registrasi Alumni
          </h2>
          <p className="text-sm text-stone-600 mt-1 mb-6">
            Pindai kode QR ini untuk membuka formulir pendaftaran alumni Pondok Pesantren Miftahul
            Ihsan.
          </p>

          <div className="inline-block p-5 bg-[#FAF9F6] border border-stone-200 rounded-xl mb-5">
            <QRCodeSVG
              value={registrationUrl}
              size={192}
              fgColor="#0B3D2E"
              bgColor="#FAF9F6"
              level="M"
            />
          </div>

          <div className="flex items-center gap-2 p-2.5 bg-stone-50 border border-stone-200 rounded-lg mb-5">
            <input
              type="text"
              readOnly
              value={registrationUrl}
              className="flex-1 bg-transparent text-xs font-mono text-stone-700 outline-none truncate"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B3D2E] bg-white border border-stone-200 rounded-md hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Disalin' : 'Salin'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              Bagikan ke WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0B3D2E] border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak QR Code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
