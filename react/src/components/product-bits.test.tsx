import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PriceTag, ProductImage, QuantityControl, Rating } from './product-bits';

describe('peças do produto', () => {
  it('mostra o preço cheio riscado e o desconto', () => {
    render(
      <>
        <PriceTag price={54} compareAt={60} discount={10} />
        <PriceTag price={108} compareAt={null} discount={0} />
      </>,
    );
    expect(screen.getByText('De')).toBeInTheDocument();
    expect(screen.getByText('por')).toBeInTheDocument();
    expect(screen.getByText('10% off')).toBeInTheDocument();
    expect(screen.getByText('R$ 54,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 60,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 108,00')).toBeInTheDocument();
    expect(screen.queryByText('0% off')).not.toBeInTheDocument();
  });

  it('anuncia a nota com uma casa decimal', () => {
    render(<Rating value={4.5} />);
    expect(screen.getByLabelText('Avaliação 4,5 de 5')).toBeInTheDocument();
  });

  it('troca foto quebrada ou ausente pelo monograma', () => {
    const broken = render(<ProductImage src="quebrada.webp" alt="Cadeira" />);
    fireEvent.error(screen.getByRole('img', { name: 'Cadeira' }));
    expect(screen.getByRole('img', { name: 'Cadeira' })).toHaveTextContent('N');
    broken.unmount();

    render(<ProductImage src="" alt="" />);
    expect(screen.getByRole('img', { name: 'Imagem indisponível' })).toHaveTextContent('N');
  });

  it('não aumenta a quantidade além do máximo', () => {
    const onChange = vi.fn();
    render(<QuantityControl value={2} max={2} label="Camisa" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Aumentar quantidade de Camisa' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Diminuir quantidade de Camisa' }));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});
