import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadCatalog } from '../lib/catalog';
import type { Product } from '../types';

type CatalogSource = 'loading' | 'api' | 'fallback';

interface CatalogState {
  products: Product[];
  source: CatalogSource;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [source, setSource] = useState<CatalogSource>('loading');

  useEffect(() => {
    let active = true;
    void loadCatalog().then((result) => {
      if (!active) return;
      setProducts(result.products);
      setSource(result.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ products, source }), [products, source]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('useCatalog precisa do CatalogProvider');
  return value;
}
