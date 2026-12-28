import React, { useState } from 'react';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { SpotlightSurface } from './MotionEffects';
import {
  type Launch,
  LAUNCH_STATUS_LABELS,
  LAUNCH_CATEGORY_LABELS,
  formatCurrencyBRL,
} from '../types/domain';

interface LaunchCardProps {
  launch: Launch;
  whatsapp?: string;
  onOpenDetail: (slug: string) => void;
  onTrackWhatsapp?: (launchId: string) => void;
}

export const LaunchCard: React.FC<LaunchCardProps> = ({
  launch,
  whatsapp,
  onOpenDetail,
  onTrackWhatsapp,
}) => {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);

  const primaryImage = launch.mediaGallery?.[0]?.url || '';
  const secondaryImage = launch.mediaGallery?.[1]?.url || '';
  const cleanWa = (whatsapp || '').replace(/\D/g, '');
  const hasWa = cleanWa.length >= 10;

  const specs: string[] = [];
  if (launch.areaMin && launch.areaMin > 0) {
    specs.push(
      launch.areaMax && launch.areaMax > launch.areaMin
        ? `${launch.areaMin}–${launch.areaMax}m²`
        : `${launch.areaMin}m²`,
    );
  }
  if (typeof launch.bedrooms === 'number' && launch.bedrooms > 0) {
    specs.push(`${launch.bedrooms} ${launch.bedrooms === 1 ? 'quarto' : 'quartos'}`);
  }
  if (typeof launch.suites === 'number' && launch.suites > 0) {
    specs.push(`${launch.suites} ${launch.suites === 1 ? 'suíte' : 'suítes'}`);
  }
  if (typeof launch.parkingSpots === 'number' && launch.parkingSpots > 0) {
    specs.push(`${launch.parkingSpots} ${launch.parkingSpots === 1 ? 'vaga' : 'vagas'}`);
  }
  if (launch.fgtsAccepted) specs.push('FGTS');

  const priceDisplay =
    launch.priceLabel ||
    (launch.priceMin && launch.priceMin > 0
      ? `A partir de ${formatCurrencyBRL(launch.priceMin)}`
      : 'Condições sob consulta');

  const locationDisplay = [launch.neighborhood, launch.city].filter(Boolean).join(' · ');

  return (
    <SpotlightSurface
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] flex flex-col transition-transform duration-300 hover:-translate-y-1"
    >
      <article className="flex flex-col h-full">
        <div
          onClick={() => onOpenDetail(launch.slug)}
          className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)] cursor-pointer"
        >
          {primaryImage && !imgError ? (
            <>
              <img
                src={primaryImage}
                alt={launch.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {secondaryImage && (
                <img
                  src={secondaryImage}
                  alt={`${launch.title} — vista complementar`}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out ${
                    hovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[var(--bg-subtle)] to-[var(--bg-canvas)] text-[var(--text-secondary)]">
              <Building2 className="w-8 h-8 mb-2 opacity-50" />
              <span className="text-xs font-medium">{launch.title}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/95">
            <span>{LAUNCH_STATUS_LABELS[launch.status]}</span>
            {launch.code && <span className="font-mono-num opacity-85">Cód. {launch.code}</span>}
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs text-[var(--text-secondary)] flex flex-wrap items-center gap-1.5">
              <span>{LAUNCH_CATEGORY_LABELS[launch.category]}</span>
              {launch.developer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{launch.developer}</span>
                </>
              )}
              {launch.deliveryForecast && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Entrega {launch.deliveryForecast}</span>
                </>
              )}
            </div>

            <h3
              onClick={() => onOpenDetail(launch.slug)}
              className="font-display text-xl font-semibold text-[var(--text-primary)] leading-snug cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
            >
              {launch.title}
            </h3>

            {locationDisplay && (
              <p className="text-xs text-[var(--text-secondary)]">{locationDisplay}</p>
            )}

            <div className="font-mono-num text-base font-semibold text-[var(--accent-primary)] pt-1">
              {priceDisplay}
            </div>

            {specs.length > 0 && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-2 border-t border-[var(--border-hairline)]">
                {specs.join(' · ')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onOpenDetail(launch.slug)}
              className="btn-pill-primary flex-1 min-w-[115px] py-2.5 px-4 text-xs font-medium group"
            >
              <span>Ver detalhes</span>
              <span className="btn-arrow-disc shrink-0">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>

            {hasWa && (
              <a
                href={`https://wa.me/55${cleanWa}?text=${encodeURIComponent(
                  `Olá! Gostaria de saber mais sobre o imóvel ${launch.title}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackWhatsapp?.(launch.id)}
                className="btn-pill-secondary py-2.5 px-4 text-xs font-medium"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </article>
    </SpotlightSurface>
  );
};
