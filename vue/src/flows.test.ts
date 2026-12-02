import { screen, waitFor, within } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderShop } from './test/render-shop';
import { CHAIR, installShopFetch, MASCARA, resumeCatalog, setCatalogMode, SHIRT } from './test/shop-fetch';

async function catalogReady() {
  expect(await screen.findByRole('heading', { name: MASCARA })).toBeInTheDocument();
}

function card(title: string) {
  const article = screen.getByRole('heading', { name: title }).closest('article');
  if (!article) throw new Error(`Card não encontrado: ${title}`);
  return article;
}

function productTitles() {
  return screen.getAllByRole('article').map((article) => within(article).getByRole('heading').textContent);
}

describe('fluxo da loja', () => {
  beforeEach(() => {
    setCatalogMode('ok');
    installShopFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mostra o carregamento e depois os três produtos', async () => {
    setCatalogMode('wait');
    await renderShop('/');
    expect(screen.getByText('Carregando produtos…')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: MASCARA })).not.toBeInTheDocument();

    resumeCatalog();
    await catalogReady();
    expect(screen.getByText('3 produtos')).toBeInTheDocument();
    expect(document.title).toBe('Norte — mercado');
    expect(productTitles()).toEqual([CHAIR, SHIRT, MASCARA]);
  });

  it('avisa quando a API falha e usa o catálogo reservado', async () => {
    setCatalogMode('down');
    await renderShop('/');
    expect(await screen.findByRole('status')).toHaveTextContent('A API pública não respondeu');
    const count = await screen.findByText(/\d+ produtos/);
    expect(Number(count.textContent?.match(/\d+/)?.[0])).toBeGreaterThan(20);
    expect(screen.getByRole('heading', { name: MASCARA })).toBeInTheDocument();
  });

  it('busca, filtra, ordena e limpa quando nada sobra', async () => {
    const { user } = await renderShop('/');
    await catalogReady();

    const [search] = screen.getAllByRole('searchbox');
    await user.type(search, 'essence');
    expect(await screen.findByText('1 produto')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: MASCARA })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: SHIRT })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(await screen.findByText('3 produtos')).toBeInTheDocument();

    await user.type(screen.getAllByRole('searchbox')[0], 'não existe');
    expect(await screen.findByText('Nenhum produto')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpar busca e filtros' }));
    expect(await screen.findByText('3 produtos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Camisas' }));
    expect(await screen.findByText('1 produto')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Camisas' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Camisas' }));
    expect(await screen.findByText('3 produtos')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Mínimo'), '100');
    expect(await screen.findByText('2 produtos')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: MASCARA })).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Máximo'), '10');
    expect(await screen.findByRole('alert')).toHaveTextContent('O preço mínimo está maior que o máximo.');
    expect(screen.getByText('Nenhum produto')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(await screen.findByText('3 produtos')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Ordenar'), 'nome');
    await waitFor(() => expect(productTitles()).toEqual([CHAIR, MASCARA, SHIRT]));
  });

  it('abre o produto, troca a foto e respeita o estoque', async () => {
    const { user } = await renderShop('/');
    await catalogReady();

    expect(within(card(CHAIR)).getByRole('button', { name: 'Esgotado' })).toBeDisabled();
    expect(within(card(CHAIR)).getByRole('img', { name: 'Imagem indisponível' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: new RegExp(MASCARA) }));
    expect(await screen.findByRole('heading', { level: 1, name: MASCARA })).toBeInTheDocument();
    expect(document.title).toBe(`${MASCARA} — Norte`);
    expect(screen.getByText('99 em estoque')).toBeInTheDocument();
    expect(screen.getByText('10% off')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Foto 1 de 2' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Foto 2 de 2' }));
    expect(screen.getByRole('img', { name: MASCARA })).toHaveAttribute('src', 'mascara-2.webp');

    await user.click(screen.getByRole('link', { name: 'Início' }));
    await catalogReady();
    const [search] = screen.getAllByRole('searchbox');
    await user.type(search, 'Camisa');
    expect(await screen.findByRole('heading', { name: SHIRT })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: MASCARA })).not.toBeInTheDocument();
  });

  it('mostra produto inexistente e o carregamento da página', async () => {
    const missing = await renderShop('/produto/1234');
    expect(await screen.findByRole('heading', { name: 'Produto não encontrado' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar ao mercado' })).toBeInTheDocument();
    missing.unmount();

    setCatalogMode('wait');
    await renderShop('/produto/1');
    expect(screen.getByRole('status')).toHaveTextContent('Carregando produto…');
    resumeCatalog();
    expect(await screen.findByRole('heading', { level: 1, name: MASCARA })).toBeInTheDocument();
  });

  it('monta o carrinho, limita o estoque e esvazia ao diminuir', async () => {
    const { user } = await renderShop('/produto/86');
    expect(await screen.findByText('Últimas 2 unidades')).toBeInTheDocument();

    const increase = screen.getByRole('button', { name: `Aumentar quantidade de ${SHIRT}` });
    await user.click(increase);
    expect(increase).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }));

    const dialog = await screen.findByRole('dialog', { name: 'Carrinho' });
    expect(within(dialog).getByText(SHIRT)).toBeInTheDocument();
    expect(within(dialog).getByText('2')).toBeInTheDocument();
    expect(within(dialog).getByText('R$ 216,00')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(`${SHIRT} adicionado ao carrinho.`);

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Abrir carrinho, 2 itens' }));
    const reopened = await screen.findByRole('dialog', { name: 'Carrinho' });
    await user.click(within(reopened).getByRole('button', { name: `Diminuir quantidade de ${SHIRT}` }));
    expect(within(reopened).getByText('Subtotal').parentElement).toHaveTextContent('R$ 108,00');
    await user.click(within(reopened).getByRole('button', { name: `Diminuir quantidade de ${SHIRT}` }));
    expect(within(reopened).getByText('Seu carrinho está vazio.')).toBeInTheDocument();
    await user.click(within(reopened).getByRole('button', { name: 'Continuar comprando' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('avisa quando o item já está no máximo e guarda o carrinho no navegador', async () => {
    const { user, unmount } = await renderShop('/');
    await catalogReady();
    const add = () => user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await add();
    await add();
    await add();
    const dialog = await screen.findByRole('dialog', { name: 'Carrinho' });
    expect(within(dialog).getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Quantidade máxima em estoque.');
    await user.click(within(dialog).getByRole('button', { name: 'Remover' }));
    expect(within(dialog).getByText('Seu carrinho está vazio.')).toBeInTheDocument();

    await user.click(within(card(MASCARA)).getByRole('button', { name: 'Adicionar' }));
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' })).toBeInTheDocument();
    unmount();

    await renderShop('/');
    await catalogReady();
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' }));
    expect(within(await screen.findByRole('dialog')).getByText(MASCARA)).toBeInTheDocument();
  });

  it('não deixa fechar pedido com carrinho vazio nem com dados inválidos', async () => {
    const empty = await renderShop('/checkout');
    expect(await screen.findByRole('heading', { name: 'Seu carrinho está vazio' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir ao mercado' })).toHaveAttribute('href', '/');
    empty.unmount();

    const { user } = await renderShop('/');
    await catalogReady();
    await user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('link', { name: 'Finalizar compra' }));
    expect(await screen.findByRole('heading', { name: 'Entrega e pagamento' })).toBeInTheDocument();
    expect(screen.getByText(SHIRT)).toBeInTheDocument();
    expect(document.title).toBe('Checkout — Norte');

    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    expect(await screen.findByText('Revise os campos destacados antes de continuar.')).toBeInTheDocument();
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument();
    expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe seu CPF.')).toBeInTheDocument();
    expect(screen.getByText('Escolha uma forma de pagamento.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome'), 'Ana 2');
    await user.type(screen.getByLabelText('E-mail'), 'ana@');
    await user.type(screen.getByLabelText('CPF'), '11111111111');
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    expect(await screen.findByText('Use apenas letras no nome.')).toBeInTheDocument();
    expect(screen.getByText('E-mail inválido.')).toBeInTheDocument();
    expect(screen.getByText('CPF inválido.')).toBeInTheDocument();
    expect(screen.getByLabelText('CPF')).toHaveValue('111.111.111-11');
  });

  it('preenche o endereço pelo CEP e conclui o pedido simulado', async () => {
    const { user } = await renderShop('/');
    await catalogReady();
    await user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('link', { name: 'Finalizar compra' }));
    await screen.findByRole('heading', { name: 'Entrega e pagamento' });

    await user.type(screen.getByLabelText('Nome'), 'Ana Silva');
    await user.type(screen.getByLabelText('E-mail'), 'ana@norte.dev');
    await user.type(screen.getByLabelText('CPF'), '52998224725');
    await user.type(screen.getByLabelText('Número'), '1000');
    await user.type(screen.getByLabelText('CEP'), '00000000');
    expect(await screen.findByText('CEP não encontrado.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('CEP'));
    await user.type(screen.getByLabelText('CEP'), '01310100');
    expect(await screen.findByText('Endereço preenchido pelo ViaCEP.')).toBeInTheDocument();
    expect(screen.getByLabelText('Logradouro')).toHaveValue('Avenida Paulista');
    expect(screen.getByLabelText('Bairro')).toHaveValue('Bela Vista');
    expect(screen.getByLabelText('Cidade')).toHaveValue('São Paulo');
    expect(screen.getByLabelText('UF')).toHaveValue('SP');
    expect(screen.getByLabelText('CPF')).toHaveValue('529.982.247-25');
    await user.click(screen.getByRole('radio', { name: /Pix/ }));
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));

    expect(await screen.findByRole('heading', { name: 'Recebemos o seu pedido' })).toBeInTheDocument();
    expect(screen.getByText(/Nenhum pagamento foi processado/)).toBeInTheDocument();
    expect(screen.getByText(/NR-[0-9A-Z]+-[0-9A-Z]{2}/)).toBeInTheDocument();
    expect(screen.getByText(SHIRT)).toBeInTheDocument();
    expect(screen.getByText('Pix')).toBeInTheDocument();
    expect(screen.getByText('Avenida Paulista, 1000')).toBeInTheDocument();
    expect(screen.getByText('CEP 01310-100')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 0 itens' })).toBeInTheDocument();
    expect(document.title).toMatch(/^Pedido NR-/);
  });

  it('explica quando o comprovante não está neste navegador', async () => {
    await renderShop('/pedido/NR-NAO-EXISTE');
    expect(await screen.findByRole('heading', { name: 'Pedido não encontrado' })).toBeInTheDocument();
    expect(document.title).toBe('Pedido — Norte');
  });
});

describe('atalho do teclado no carrinho vazio', () => {
  beforeEach(() => {
    setCatalogMode('ok');
    installShopFetch();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('abre e fecha sem itens', async () => {
    const user = userEvent.setup();
    await renderShop('/');
    await catalogReady();
    await user.click(screen.getByRole('button', { name: 'Abrir carrinho, 0 itens' }));
    expect(await screen.findByText('Seu carrinho está vazio.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
