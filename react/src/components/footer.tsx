import { containerClass } from '../lib/ui';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className={`${containerClass} grid gap-6 py-10 sm:grid-cols-[1.4fr_1fr]`}>
        <div>
          <p className="font-display text-3xl">Norte</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-mist">
            Mercado de demonstração com catálogo público, carrinho neste navegador e checkout simulado.
            Nenhum pedido é cobrado.
          </p>
        </div>
        <p className="text-sm leading-6 text-mist sm:text-right">
          Projeto de{' '}
          <a
            className="font-medium text-ink underline decoration-clay/60 underline-offset-4"
            href="https://www.linkedin.com/in/gustavogodoy1994/"
            target="_blank"
            rel="noreferrer"
          >
            Gustavo Godoy
          </a>
          , desenvolvedor front-end.
        </p>
      </div>
    </footer>
  );
}
