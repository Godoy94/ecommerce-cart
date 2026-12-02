import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen, within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from './app.routes';
import { CHAIR, installShopFetch, MASCARA, resumeCatalog, setCatalogMode, SHIRT } from '../testing/shop-fetch';

type ShopUser = {
  click: (target: Element) => Promise<void>;
  type: (target: Element, text: string) => Promise<void>;
  clear: (target: Element) => Promise<void>;
  selectOptions: (target: Element, value: string) => Promise<void>;
  keyboard: (keys: string) => Promise<void>;
};

async function open(path: string) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const harness = await RouterTestingHarness.create(path);
  await harness.fixture.whenStable();
  const user = userEvent.setup();
  const settle = async () => {
    await harness.fixture.whenStable();
  };
  const wrapped: ShopUser = {
    async click(target) {
      await user.click(target);
      await settle();
    },
    async type(target, text) {
      await user.type(target, text);
      await settle();
    },
    async clear(target) {
      await user.clear(target);
      await settle();
    },
    async selectOptions(target, value) {
      await user.selectOptions(target, value);
      await settle();
    },
    async keyboard(keys) {
      await user.keyboard(keys);
      await settle();
    },
  };
  return { harness, user: wrapped };
}

async function see(harness: RouterTestingHarness, expected: string) {
  const start = Date.now();
  while (Date.now() - start < 2500) {
    await harness.fixture.whenStable();
    if (document.body.textContent?.includes(expected)) return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Não apareceu: ${expected}\n${document.body.textContent?.slice(0, 700)}`);
}

function card(title: string) {
  const article = screen.getByRole('heading', { name: title }).closest('article');
  if (!article) throw new Error(`Card não encontrado: ${title}`);
  return article;
}

function productTitles() {
  return screen.getAllByRole('article').map((article) => within(article).getByRole('heading').textContent);
}

function field(name: string) {
  const element = screen.getByLabelText(name);
  if (!(element instanceof HTMLInputElement) && !(element instanceof HTMLSelectElement)) {
    throw new Error(name);
  }
  return element;
}

describe('fluxo da loja', () => {
  beforeEach(() => {
    localStorage.clear();
    setCatalogMode('ok');
    installShopFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mostra o carregamento e depois os três produtos', async () => {
    setCatalogMode('wait');
    const { harness } = await open('/');
    expect(document.body.textContent).toContain('Carregando produtos…');
    expect(document.body.textContent).not.toContain(MASCARA);
    resumeCatalog();
    await see(harness, MASCARA);
    expect(document.body.textContent).toContain('3 produtos');
    expect(document.title).toBe('Norte — mercado');
    expect(productTitles()).toEqual([CHAIR, SHIRT, MASCARA]);
  });

  it('avisa quando a API falha e usa o catálogo reservado', async () => {
    setCatalogMode('down');
    const { harness } = await open('/');
    await see(harness, 'A API pública não respondeu');
    const count = screen.getByText(/\d+ produtos/);
    expect(Number(count.textContent?.match(/\d+/)?.[0])).toBeGreaterThan(20);
    expect(screen.getByRole('heading', { name: MASCARA })).toBeTruthy();
  });

  it('busca, filtra, ordena e limpa quando nada sobra', async () => {
    const { harness, user } = await open('/');
    await see(harness, MASCARA);

    const search = () => screen.getAllByRole('searchbox')[0];
    if (!search()) throw new Error('busca');
    await user.type(search(), 'essence');
    await see(harness, '1 produto');
    expect(screen.queryByRole('heading', { name: SHIRT })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Limpar' }));
    await see(harness, '3 produtos');

    await user.type(screen.getAllByRole('searchbox')[0], 'não existe');
    await see(harness, 'Nenhum produto');
    await user.click(screen.getByRole('button', { name: 'Limpar busca e filtros' }));
    await see(harness, '3 produtos');

    await user.click(screen.getByRole('button', { name: 'Camisas' }));
    await see(harness, '1 produto');
    expect(screen.getByRole('button', { name: 'Camisas' }).getAttribute('aria-pressed')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Camisas' }));
    await see(harness, '3 produtos');

    await user.type(screen.getByLabelText('Mínimo'), '100');
    await see(harness, '2 produtos');
    expect(screen.queryByRole('heading', { name: MASCARA })).toBeNull();
    await user.type(screen.getByLabelText('Máximo'), '10');
    await see(harness, 'O preço mínimo está maior que o máximo.');
    expect(document.body.textContent).toContain('Nenhum produto');
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    await see(harness, '3 produtos');

    await user.selectOptions(screen.getByLabelText('Ordenar'), 'nome');
    await see(harness, MASCARA);
    expect(productTitles()).toEqual([CHAIR, MASCARA, SHIRT]);
  });

  it('abre o produto, troca a foto e respeita o estoque', async () => {
    const { harness, user } = await open('/');
    await see(harness, MASCARA);
    const soldOut = within(card(CHAIR)).getByRole('button', { name: 'Esgotado' });
    expect(soldOut).toBeInstanceOf(HTMLButtonElement);
    expect((soldOut as HTMLButtonElement).disabled).toBe(true);
    expect(within(card(CHAIR)).getByRole('img', { name: 'Imagem indisponível' })).toBeTruthy();

    await user.click(screen.getByRole('link', { name: new RegExp(MASCARA) }));
    await see(harness, '99 em estoque');
    expect(screen.getByRole('heading', { level: 1, name: MASCARA })).toBeTruthy();
    expect(document.title).toBe(`${MASCARA} — Norte`);
    expect(document.body.textContent).toContain('10% off');
    expect(screen.getByRole('button', { name: 'Foto 1 de 2' }).getAttribute('aria-pressed')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Foto 2 de 2' }));
    expect(screen.getByRole('img', { name: MASCARA }).getAttribute('src')).toBe('mascara-2.webp');

    await user.click(screen.getByRole('link', { name: 'Início' }));
    await see(harness, '3 produtos');
    await user.type(screen.getAllByRole('searchbox')[0], 'Camisa');
    await see(harness, '1 produto');
    expect(screen.queryByRole('heading', { name: MASCARA })).toBeNull();
  });

  it('mostra produto inexistente e o carregamento da página', async () => {
    const missing = await open('/produto/1234');
    await see(missing.harness, 'Produto não encontrado');
    expect(screen.getByRole('link', { name: 'Voltar ao mercado' })).toBeTruthy();

    setCatalogMode('wait');
    const loading = await open('/produto/1');
    expect(document.body.textContent).toContain('Carregando produto…');
    resumeCatalog();
    await see(loading.harness, MASCARA);
    expect(screen.getByRole('heading', { level: 1, name: MASCARA })).toBeTruthy();
  });

  it('monta o carrinho, limita o estoque e esvazia ao diminuir', async () => {
    const { harness, user } = await open('/produto/86');
    await see(harness, 'Últimas 2 unidades');
    const increase = screen.getByRole('button', { name: `Aumentar quantidade de ${SHIRT}` });
    await user.click(increase);
    expect((increase as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }));
    await see(harness, 'Finalizar compra');
    const dialog = screen.getByRole('dialog', { name: 'Carrinho' });
    expect(within(dialog).getByText(SHIRT)).toBeTruthy();
    expect(within(dialog).getByText('2')).toBeTruthy();
    expect(within(dialog).getByText('R$ 216,00')).toBeTruthy();
    expect(document.body.textContent).toContain(`${SHIRT} adicionado ao carrinho.`);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Abrir carrinho, 2 itens' }));
    const reopened = screen.getByRole('dialog', { name: 'Carrinho' });
    await user.click(within(reopened).getByRole('button', { name: `Diminuir quantidade de ${SHIRT}` }));
    expect(within(reopened).getByText('Subtotal').parentElement?.textContent?.replace(/\u00a0/g, ' ')).toContain('R$ 108,00');
    await user.click(within(reopened).getByRole('button', { name: `Diminuir quantidade de ${SHIRT}` }));
    expect(within(reopened).getByText('Seu carrinho está vazio.')).toBeTruthy();
    await user.click(within(reopened).getByRole('button', { name: 'Continuar comprando' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('avisa quando o item já está no máximo e guarda o carrinho no navegador', async () => {
    const first = await open('/');
    await see(first.harness, MASCARA);
    const add = () => first.user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await add();
    await add();
    await add();
    const dialog = screen.getByRole('dialog', { name: 'Carrinho' });
    expect(within(dialog).getByText('2')).toBeTruthy();
    expect(document.body.textContent).toContain('Quantidade máxima em estoque.');
    await first.user.click(within(dialog).getByRole('button', { name: 'Remover' }));
    expect(within(dialog).getByText('Seu carrinho está vazio.')).toBeTruthy();
    await first.user.click(within(card(MASCARA)).getByRole('button', { name: 'Adicionar' }));
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' })).toBeTruthy();

    const second = await open('/');
    await see(second.harness, MASCARA);
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' })).toBeTruthy();
    await second.user.click(screen.getByRole('button', { name: 'Abrir carrinho, 1 item' }));
    expect(within(screen.getByRole('dialog')).getByText(MASCARA)).toBeTruthy();
  });

  it('não deixa fechar pedido com carrinho vazio nem com dados inválidos', async () => {
    const empty = await open('/checkout');
    await see(empty.harness, 'Seu carrinho está vazio');
    expect(screen.getByRole('link', { name: 'Ir ao mercado' }).getAttribute('href')).toBe('/');

    const { harness, user } = await open('/');
    await see(harness, MASCARA);
    await user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Finalizar compra' }));
    await see(harness, 'Entrega e pagamento');
    expect(document.body.textContent).toContain(SHIRT);
    expect(document.title).toBe('Checkout — Norte');

    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    await see(harness, 'Revise os campos destacados antes de continuar.');
    expect(document.body.textContent).toContain('Informe seu nome.');
    expect(document.body.textContent).toContain('Informe seu e-mail.');
    expect(document.body.textContent).toContain('Informe seu CPF.');
    expect(document.body.textContent).toContain('Escolha uma forma de pagamento.');

    await user.type(screen.getByLabelText('Nome'), 'Ana 2');
    await user.type(screen.getByLabelText('E-mail'), 'ana@');
    await user.type(screen.getByLabelText('CPF'), '11111111111');
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    await see(harness, 'Use apenas letras no nome.');
    expect(document.body.textContent).toContain('E-mail inválido.');
    expect(document.body.textContent).toContain('CPF inválido.');
    expect(field('CPF').value).toBe('111.111.111-11');
  });

  it('preenche o endereço pelo CEP e conclui o pedido simulado', async () => {
    const { harness, user } = await open('/');
    await see(harness, MASCARA);
    await user.click(within(card(SHIRT)).getByRole('button', { name: 'Adicionar' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Finalizar compra' }));
    await see(harness, 'Entrega e pagamento');

    await user.type(screen.getByLabelText('Nome'), 'Ana Silva');
    await user.type(screen.getByLabelText('E-mail'), 'ana@norte.dev');
    await user.type(screen.getByLabelText('CPF'), '52998224725');
    await user.type(screen.getByLabelText('Número'), '1000');
    await user.type(screen.getByLabelText('CEP'), '00000000');
    await see(harness, 'CEP não encontrado.');
    await user.clear(screen.getByLabelText('CEP'));
    await user.type(screen.getByLabelText('CEP'), '01310100');
    await see(harness, 'Endereço preenchido pelo ViaCEP.');
    expect(field('Logradouro').value).toBe('Avenida Paulista');
    expect(field('Bairro').value).toBe('Bela Vista');
    expect(field('Cidade').value).toBe('São Paulo');
    expect(field('UF').value).toBe('SP');
    expect(field('CPF').value).toBe('529.982.247-25');
    await user.click(screen.getByRole('radio', { name: /Pix/ }));
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));

    await see(harness, 'Recebemos o seu pedido');
    expect(document.body.textContent).toContain('Nenhum pagamento foi processado');
    expect(document.body.textContent).toMatch(/NR-[0-9A-Z]+-[0-9A-Z]{2}/);
    expect(document.body.textContent).toContain(SHIRT);
    expect(document.body.textContent).toContain('Pix');
    expect(document.body.textContent).toContain('Avenida Paulista, 1000');
    expect(document.body.textContent).toContain('CEP 01310-100');
    expect(screen.getByRole('button', { name: 'Abrir carrinho, 0 itens' })).toBeTruthy();
    expect(document.title).toMatch(/^Pedido NR-/);
  });

  it('explica quando o comprovante não está neste navegador', async () => {
    const { harness } = await open('/pedido/NR-NAO-EXISTE');
    await see(harness, 'Pedido não encontrado');
    expect(document.title).toBe('Pedido — Norte');
  });

  it('abre e fecha o carrinho vazio', async () => {
    const { harness, user } = await open('/');
    await see(harness, MASCARA);
    await user.click(screen.getByRole('button', { name: 'Abrir carrinho, 0 itens' }));
    await see(harness, 'Seu carrinho está vazio.');
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
