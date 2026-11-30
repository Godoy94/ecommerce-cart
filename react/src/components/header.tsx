import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useCart } from '../state/cart-context';
import { containerClass, inputClass } from '../lib/ui';
import { BagIcon, MarkIcon } from './icons';

export function Header() {
  const cart = useCart();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const query = location.pathname === '/' ? (params.get('q') ?? '') : '';
  const [term, setTerm] = useState(query);

  useEffect(() => {
    setTerm(query);
  }, [query]);

  function commit(nextTerm: string) {
    if (location.pathname === '/') {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (nextTerm) next.set('q', nextTerm);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
      return;
    }
    const next = new URLSearchParams();
    if (nextTerm) next.set('q', nextTerm);
    void navigate({ pathname: '/', search: next.toString() });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    commit(term.trim());
  }

  const itemLabel = cart.count === 1 ? '1 item' : `${cart.count} itens`;

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className={`${containerClass} flex flex-col gap-3 py-3`}>
        <div className="flex items-center gap-3">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay text-white">
              <MarkIcon />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-2xl leading-none tracking-tight">Norte</span>
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist">Mercado</span>
            </span>
          </Link>
          <form role="search" className="relative mx-auto hidden min-w-0 max-w-xl flex-1 md:block" onSubmit={onSubmit}>
            <label htmlFor="busca" className="sr-only">
              Buscar produtos
            </label>
            <input
              id="busca"
              type="search"
              name="q"
              value={term}
              placeholder="Buscar por nome, marca ou categoria"
              className={`${inputClass(false)} pr-16`}
              onChange={(event) => {
                const next = event.target.value;
                setTerm(next);
                commit(next);
              }}
            />
            {term ? (
              <button
                type="button"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-mist"
                onClick={() => {
                  setTerm('');
                  commit('');
                }}
              >
                Limpar
              </button>
            ) : null}
          </form>
          <button
            type="button"
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-2 text-sm font-medium"
            aria-expanded={cart.open}
            aria-controls="carrinho"
            aria-label={`Abrir carrinho, ${itemLabel}`}
            onClick={() => cart.setOpen(true)}
          >
            <BagIcon />
            <span className="hidden sm:inline" aria-hidden="true">
              Carrinho
            </span>
            {cart.count > 0 ? (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-xs text-white tabular-nums" aria-hidden="true">
                {cart.count > 99 ? '99+' : cart.count}
              </span>
            ) : null}
          </button>
        </div>
        <form role="search" className="relative md:hidden" onSubmit={onSubmit}>
          <label htmlFor="busca-mobile" className="sr-only">
            Buscar produtos
          </label>
          <input
            id="busca-mobile"
            type="search"
            name="q"
            value={term}
            placeholder="Buscar por nome, marca ou categoria"
            className={inputClass(false)}
            onChange={(event) => {
              const next = event.target.value;
              setTerm(next);
              commit(next);
            }}
          />
        </form>
      </div>
    </header>
  );
}
