import { memo } from 'react';
import { Link } from 'react-router';
import { categoryLabel } from '../lib/catalog';
import { primaryClass } from '../lib/ui';
import { useCart } from '../state/cart-context';
import type { Product } from '../types';
import { PriceTag, ProductImage, Rating } from './product-bits';

export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const cart = useCart();
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-ink/30">
      <Link to={`/produto/${product.id}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square bg-sand">
          <ProductImage src={product.thumbnail} alt="" className="h-full w-full object-contain p-4" />
          {product.discountPercentage > 0 ? (
            <span className="absolute top-3 left-3 rounded-full bg-ink px-2 py-1 text-xs font-medium text-paper">
              −{product.discountPercentage}%
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-mist">
            {categoryLabel(product.category)}
            {product.brand ? ` · ${product.brand}` : ''}
          </p>
          <h2 className="line-clamp-2 font-display text-xl leading-tight">{product.title}</h2>
          <Rating value={product.rating} />
          <PriceTag price={product.price} compareAt={product.compareAt} discount={0} />
        </div>
      </Link>
      <div className="px-4 pb-4">
        <button
          type="button"
          className={`${primaryClass} w-full`}
          disabled={product.stock < 1}
          onClick={() => cart.add(product, 1)}
        >
          {product.stock < 1 ? 'Esgotado' : 'Adicionar'}
        </button>
      </div>
    </article>
  );
});
