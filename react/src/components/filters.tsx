import { categoryLabel } from '../lib/catalog';
import { chipClass, eyebrowClass, inputClass, textLinkClass } from '../lib/ui';

export function Filters({
  categories,
  category,
  min,
  max,
  bounds,
  onCategory,
  onMin,
  onMax,
  onClear,
}: {
  categories: string[];
  category: string;
  min: string;
  max: string;
  bounds: { min: number; max: number };
  onCategory: (category: string) => void;
  onMin: (value: string) => void;
  onMax: (value: string) => void;
  onClear: () => void;
}) {
  const minNumber = Number(min.replace(',', '.'));
  const maxNumber = Number(max.replace(',', '.'));
  const inverted = min !== '' && max !== '' && Number.isFinite(minNumber) && Number.isFinite(maxNumber) && minNumber > maxNumber;
  const active = Boolean(category || min || max);

  return (
    <div className="space-y-6 rounded-3xl border border-line bg-card/70 p-4">
      <div>
        <h2 className={eyebrowClass}>Categoria</h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categoria">
          <button type="button" className={chipClass(category === '')} aria-pressed={category === ''} onClick={() => onCategory('')}>
            Todas
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={chipClass(category === item)}
              aria-pressed={category === item}
              onClick={() => onCategory(category === item ? '' : item)}
            >
              {categoryLabel(item)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h2 className={eyebrowClass}>Faixa de preço</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-sm" htmlFor="preco-min">
            <span className="mb-1 block text-mist">Mínimo</span>
            <input
              id="preco-min"
              className={inputClass(inverted)}
              inputMode="decimal"
              value={min}
              placeholder={bounds.min ? bounds.min.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : '0'}
              onChange={(event) => onMin(event.target.value)}
            />
          </label>
          <label className="block text-sm" htmlFor="preco-max">
            <span className="mb-1 block text-mist">Máximo</span>
            <input
              id="preco-max"
              className={inputClass(inverted)}
              inputMode="decimal"
              value={max}
              placeholder={bounds.max ? bounds.max.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : '0'}
              onChange={(event) => onMax(event.target.value)}
            />
          </label>
        </div>
        {inverted ? (
          <p className="mt-2 text-sm text-danger" role="alert">
            O preço mínimo está maior que o máximo.
          </p>
        ) : (
          <p className="mt-2 text-xs text-mist">Valores em reais.</p>
        )}
      </div>
      {active ? (
        <button type="button" className={textLinkClass} onClick={onClear}>
          Limpar filtros
        </button>
      ) : null}
    </div>
  );
}
