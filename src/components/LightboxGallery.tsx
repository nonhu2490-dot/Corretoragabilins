import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { MediaItem } from '../types/domain';

interface LightboxGalleryProps {
  items: MediaItem[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export const LightboxGallery: React.FC<LightboxGalleryProps> = ({
  items,
  initialIndex = 0,
  isOpen,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setIndex(initialIndex);
    setZoomed(false);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((prev) => (prev + 1) % items.length);
      if (e.key === 'ArrowLeft') setIndex((prev) => (prev - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, items.length, onClose]);

  if (!isOpen || items.length === 0) return null;

  const current = items[index] || items[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Galeria de fotografias"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="text-sm">
          <span className="font-mono-num text-white/70">
            {index + 1} / {items.length}
          </span>
          {current.roomLabel && (
            <span className="ml-3 font-medium">{current.roomLabel}</span>
          )}
          {current.caption && (
            <span className="ml-2 text-white/70 hidden sm:inline">· {current.caption}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="p-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={zoomed ? 'Reduzir zoom' : 'Ampliar imagem'}
          >
            {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar galeria"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-auto p-4 sm:p-8">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
          className="absolute left-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/80 transition-colors cursor-pointer"
          aria-label="Imagem anterior"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <img
          src={current.url}
          alt={current.caption || current.roomLabel || 'Foto do lançamento'}
          referrerPolicy="no-referrer"
          onClick={() => setZoomed((z) => !z)}
          className={`max-h-[75vh] w-auto object-contain transition-transform duration-300 cursor-zoom-in ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
          }`}
        />

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % items.length)}
          className="absolute right-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/80 transition-colors cursor-pointer"
          aria-label="Próxima imagem"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {items.length > 1 && (
        <div className="px-6 py-3 border-t border-white/10 flex items-center gap-2 overflow-x-auto justify-center">
          {items.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              className={`w-16 h-12 rounded overflow-hidden border transition-opacity shrink-0 cursor-pointer ${
                idx === index ? 'border-white opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              <img
                src={item.url}
                alt={item.roomLabel || `Miniatura ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
