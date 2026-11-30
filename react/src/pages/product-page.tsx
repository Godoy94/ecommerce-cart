import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { categoryLabel } from '../lib/catalog';
import { containerClass, eyebrowClass, pageTitleClass, primaryClass, textLinkClass } from '../lib/ui';
import { useCart } from '../state/cart-context';
import { useCatalog } from '../state/catalog-context';
import { useDocumentTitle } from '../hooks/use-document-title';
import { PriceTag, ProductImage, QuantityControl, Rating } from '../components/product-bits';

export function ProductPage() {
  const { id } = useParams();
  const productId = Number(id);
  const { products, source } = useCatalog();
  const cart = useCart();
  const product = products.find((item) => item.id === productId) ?? null;
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useDocumentTitle(product ? `${product.title} — Norte` : 'Produto — Norte');

  useEffect(() => {
    setPhoto(0);
    setQuantity(1);
  }, [productId]);

  if (!product && source === 'loading') {
    return (
      <main id="conteudo" tabIndex={-1} className={`${containerClass} py-16 outline-none`}>
        <p role="status">Carregando produto…</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main id="conteudo" tabIndex={-1} className={`${containerClass} py-16 outline-none`}>
        <p className={eyebrowClass}>Catálogo</p>
        <h1 className={`mt-2 ${pageTitleClass}`}>Produto não encontrado</h1>
        <Link to="/" className={`${textLinkClass} mt-6 inline-block`}>
          Voltar ao mercado
        </Link>
      </main>
    );
  }

  const photos = product.images.length > 0 ? product.images : [product.thumbnail];
  const selected = photos[Math.min(photo, photos.length - 1)] ?? product.thumbnail;
  const stockLabel =
    product.stock < 1 ? 'Esgotado' : product.stock < 8 ? `Últimas ${product.stock} unidades` : `${product.stock} em estoque`;

  return (
    <main id="conteudo" tabIndex={-1} className={`${containerClass} py-8 outline-none sm:py-12`}>
      <nav aria-label="Trilha" className="mb-6 text-sm text-mist">
        <Link to="/" className={textLinkClass}>
          Início
        </Link>
        <span aria-hidden="true"> / </span>
        <Link to={`/?categoria=${encodeURIComponent(product.category)}`} className={textLinkClass}>
          {categoryLabel(product.category)}
        </Link>
      </nav>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border border-line bg-sand">
            <ProductImage src={selected} alt={product.title} loading="eager" className="aspect-square w-full object-contain p-6" />
          </div>
          {photos.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Fotos do produto">
              {photos.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-2xl border bg-sand ${index === photo ? 'border-clay' : 'border-line'}`}
                  aria-label={`Foto ${index + 1} de ${photos.length}`}
                  aria-pressed={index === photo}
                  onClick={() => setPhoto(index)}
                >
                  <ProductImage src={image} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div>
          <p className={eyebrowClass}>
            {categoryLabel(product.category)}
            {product.brand ? ` · ${product.brand}` : ''}
          </p>
          <h1 className={`mt-2 ${pageTitleClass}`}>{product.title}</h1>
          <div className="mt-4">
            <Rating value={product.rating} />
          </div>
          <div className="mt-4 text-lg">
            <PriceTag price={product.price} compareAt={product.compareAt} discount={product.discountPercentage} />
          </div>
          <p className="mt-2 text-sm text-mist">{stockLabel}</p>
          <p className="mt-6 max-w-prose text-sm leading-7 text-ink/90 sm:text-base">{product.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityControl
              value={quantity}
              max={Math.max(product.stock, 1)}
              label={product.title}
              onChange={(next) => setQuantity(Math.min(Math.max(1, next), Math.max(product.stock, 1)))}
            />
            <button
              type="button"
              className={primaryClass}
              disabled={product.stock < 1}
              onClick={() => cart.add(product, quantity)}
            >
              {product.stock < 1 ? 'Esgotado' : 'Adicionar ao carrinho'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
