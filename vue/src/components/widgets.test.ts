import { fireEvent, render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import PriceTag from './PriceTag.vue';
import ProductImage from './ProductImage.vue';
import QuantityControl from './QuantityControl.vue';
import RatingStars from './RatingStars.vue';

describe('peças do produto', () => {
  it('mostra o preço cheio riscado e o desconto', () => {
    render(PriceTag, { props: { price: 54, compareAt: 60, discount: 10 } });
    expect(screen.getByText('De')).toBeInTheDocument();
    expect(screen.getByText('por')).toBeInTheDocument();
    expect(screen.getByText('10% off')).toBeInTheDocument();
    expect(screen.getByText('R$ 54,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 60,00')).toBeInTheDocument();
    render(PriceTag, { props: { price: 108, compareAt: null, discount: 0 } });
    expect(screen.getByText('R$ 108,00')).toBeInTheDocument();
    expect(screen.queryByText('0% off')).not.toBeInTheDocument();
  });

  it('anuncia a nota com uma casa decimal', () => {
    render(RatingStars, { props: { value: 4.5 } });
    expect(screen.getByLabelText('Avaliação 4,5 de 5')).toBeInTheDocument();
  });

  it('troca foto quebrada ou ausente pelo monograma', async () => {
    render(ProductImage, { props: { src: 'quebrada.webp', alt: 'Cadeira' } });
    await fireEvent.error(screen.getByRole('img', { name: 'Cadeira' }));
    expect(screen.getByRole('img', { name: 'Cadeira' })).toHaveTextContent('N');

    render(ProductImage, { props: { src: '', alt: '' } });
    expect(screen.getByRole('img', { name: 'Imagem indisponível' })).toHaveTextContent('N');
  });

  it('não aumenta a quantidade além do máximo', async () => {
    const { emitted } = render(QuantityControl, { props: { value: 2, max: 2, label: 'Camisa' } });
    expect(screen.getByRole('button', { name: 'Aumentar quantidade de Camisa' })).toBeDisabled();
    await fireEvent.click(screen.getByRole('button', { name: 'Diminuir quantidade de Camisa' }));
    expect(emitted().change).toEqual([[1]]);
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});
