import { useState } from 'react';
import { formatBRL } from '../lib/money';
import { StarIcon } from './icons';

export function ProductImage({
  src,
  alt,
  className,
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        className={`grid place-items-center bg-sand font-display text-3xl text-clay ${className ?? ''}`}
        role="img"
        aria-label={alt || 'Imagem indisponível'}
      >
        N
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function Rating({ value }: { value: number }) {
  const rounded = Math.round(value);
  const printed = value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <p className="flex items-center gap-1 text-sm text-mist" aria-label={`Avaliação ${printed} de 5`}>
      <span aria-hidden="true" className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} filled={star <= rounded} />
        ))}
      </span>
      <span aria-hidden="true" className="tabular-nums">
        {printed}
      </span>
    </p>
  );
}

export function PriceTag({
  price,
  compareAt,
  discount,
}: {
  price: number;
  compareAt: number | null;
  discount: number;
}) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      {compareAt != null ? (
        <>
          <span className="sr-only">De </span>
          <s className="text-sm text-mist">{formatBRL(compareAt)}</s>
          <span className="sr-only"> por </span>
        </>
      ) : null}
      <span className="font-semibold tabular-nums text-ink">{formatBRL(price)}</span>
      {discount > 0 ? <span className="text-xs font-semibold text-ok">{discount}% off</span> : null}
    </p>
  );
}

export function QuantityControl({
  value,
  max,
  label,
  onChange,
}: {
  value: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-card">
      <button
        type="button"
        className="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
        aria-label={`Diminuir quantidade de ${label}`}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="min-w-6 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="px-3 py-1.5 text-lg leading-none disabled:opacity-40"
        aria-label={`Aumentar quantidade de ${label}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
      >
        +
      </button>
    </div>
  );
}
