import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PriceTag, ProductImage, QuantityControl, Rating } from './widgets';

describe('peças do produto', () => {
  it('mostra o preço cheio riscado, o desconto e a nota', async () => {
    const price = TestBed.createComponent(PriceTag);
    price.componentRef.setInput('price', 54);
    price.componentRef.setInput('compareAt', 60);
    price.componentRef.setInput('discount', 10);
    await price.whenStable();
    expect(price.nativeElement.textContent).toContain('De');
    expect(price.nativeElement.textContent).toContain('por');
    expect(price.nativeElement.textContent).toContain('10% off');
    expect(price.nativeElement.textContent.replace(/\u00a0/g, ' ')).toContain('R$ 54,00');
    expect(price.nativeElement.textContent.replace(/\u00a0/g, ' ')).toContain('R$ 60,00');

    const plain = TestBed.createComponent(PriceTag);
    plain.componentRef.setInput('price', 108);
    plain.componentRef.setInput('compareAt', null);
    plain.componentRef.setInput('discount', 0);
    await plain.whenStable();
    expect(plain.nativeElement.textContent).not.toContain('% off');
    expect(plain.nativeElement.textContent.replace(/\u00a0/g, ' ')).toContain('R$ 108,00');

    const rating = TestBed.createComponent(Rating);
    rating.componentRef.setInput('value', 4.5);
    await rating.whenStable();
    expect(rating.nativeElement.querySelector('p')?.getAttribute('aria-label')).toBe('Avaliação 4,5 de 5');
  });

  it('troca foto quebrada ou ausente pelo monograma', async () => {
    const empty = TestBed.createComponent(ProductImage);
    empty.componentRef.setInput('src', '');
    empty.componentRef.setInput('alt', '');
    await empty.whenStable();
    expect(empty.nativeElement.textContent).toContain('N');
    expect(empty.nativeElement.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Imagem indisponível');

    const broken = TestBed.createComponent(ProductImage);
    broken.componentRef.setInput('src', 'quebrada.webp');
    broken.componentRef.setInput('alt', 'Cadeira');
    await broken.whenStable();
    const image = broken.nativeElement.querySelector('img');
    if (!(image instanceof HTMLImageElement)) throw new Error('imagem');
    image.dispatchEvent(new Event('error'));
    await broken.whenStable();
    expect(broken.nativeElement.textContent).toContain('N');
    expect(broken.nativeElement.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Cadeira');
  });

  it('não aumenta a quantidade além do máximo', async () => {
    const fixture = TestBed.createComponent(QuantityControl);
    fixture.componentRef.setInput('value', 2);
    fixture.componentRef.setInput('max', 2);
    fixture.componentRef.setInput('label', 'Camisa');
    const emitted: number[] = [];
    fixture.componentInstance.changed.subscribe((value) => emitted.push(value));
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const plus = root.querySelector('[aria-label="Aumentar quantidade de Camisa"]');
    const minus = root.querySelector('[aria-label="Diminuir quantidade de Camisa"]');
    if (!(plus instanceof HTMLButtonElement) || !(minus instanceof HTMLButtonElement)) throw new Error('botões');
    expect(plus.disabled).toBe(true);
    minus.click();
    await fixture.whenStable();
    expect(emitted).toEqual([1]);
    expect(root.textContent).toContain('2');
  });
});
