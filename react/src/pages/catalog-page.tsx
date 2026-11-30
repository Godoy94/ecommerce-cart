import { useMemo } from 'react';
import { categoriesIn, filterProducts, parseMoneyParam, parseSort, priceBounds, productCountLabel } from '../lib/catalog';
import { containerClass, eyebrowClass, inputClass, pageTitleClass } from '../lib/ui';
import { useCatalog } from '../state/catalog-context';
import { Filters } from '../components/filters';
import { ProductCard } from '../components/product-card';
import { useDocumentTitle } from '../hooks/use-document-title';
import { useSearchParams } from 'react-router';

export function CatalogPage() {
  useDocumentTitle('Norte — mercado');
  const { products, source } = useCatalog();
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const category = params.get('categoria') ?? '';
  const minRaw = params.get('min') ?? '';
  const maxRaw = params.get('max') ?? '';
  const sort = parseSort(params.get('ordem'));

  const visible = useMemo(
    () =>
      filterProducts(products, {
        search,
        category,
        min: parseMoneyParam(minRaw),
        max: parseMoneyParam(maxRaw),
        sort,
      }),
    [products, search, category, minRaw, maxRaw, sort],
  );
  const categories = useMemo(() => categoriesIn(products), [products]);
  const bounds = useMemo(() => priceBounds(products), [products]);

  function update(partial: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(partial)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  }

  return (
    <main id="conteudo" tabIndex={-1} className={`${containerClass} py-8 outline-none sm:py-12`}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className={eyebrowClass}>Coleção</p>
          <h1 className={`mt-2 ${pageTitleClass}`}>O mercado</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-mist sm:text-base">
            Beleza, casa, despensa e eletrônicos de um catálogo público. Os preços estão em reais,
            convertidos para esta vitrine (US$ × 5,40).
          </p>
        </div>
        <label className="block w-full text-sm sm:w-56" htmlFor="ordem">
          <span className="mb-1 block text-mist">Ordenar</span>
          <select
            id="ordem"
            className={inputClass(false)}
            value={sort}
            onChange={(event) => update({ ordem: event.target.value === 'destaque' ? '' : event.target.value })}
          >
            <option value="destaque">Destaques</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="nome">Nome</option>
          </select>
        </label>
      </div>

      {source === 'fallback' ? (
        <p className="mt-6 rounded-2xl border border-line bg-clay-soft px-4 py-3 text-sm" role="status">
          A API pública não respondeu. Você está vendo o catálogo reservado neste projeto.
        </p>
      ) : null}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="lg:sticky lg:top-28">
          <Filters
            categories={categories}
            category={category}
            min={minRaw}
            max={maxRaw}
            bounds={bounds}
            onCategory={(value) => update({ categoria: value })}
            onMin={(value) => update({ min: value })}
            onMax={(value) => update({ max: value })}
            onClear={() => update({ categoria: '', min: '', max: '' })}
          />
        </aside>
        <section aria-labelledby="resultado-titulo">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 id="resultado-titulo" className="sr-only">
              Produtos
            </h2>
            <p className="text-sm text-mist" aria-live="polite">
              {source === 'loading' ? 'Carregando produtos…' : productCountLabel(visible.length)}
            </p>
          </div>
          {source === 'loading' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-3xl border border-line bg-card">
                  <div className="aspect-square animate-pulse bg-sand" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-20 rounded-full bg-sand" />
                    <div className="h-5 w-3/4 rounded-full bg-sand" />
                    <div className="h-4 w-1/2 rounded-full bg-sand" />
                  </div>
                </div>
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
              <p className="font-display text-3xl">Nenhum produto</p>
              <p className="mt-2 text-sm text-mist">Tente outro termo, categoria ou faixa de preço.</p>
              <button type="button" className="mt-4 text-sm font-medium underline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                Limpar busca e filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
