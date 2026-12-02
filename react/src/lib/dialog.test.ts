import { afterEach, describe, expect, it } from 'vitest';
import { bindDialog } from './dialog';

function press(key: string, shiftKey = false) {
  document.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
}

describe('foco do diálogo', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
  });

  it('prende o Tab, fecha no Escape e devolve o foco', () => {
    const opener = document.createElement('button');
    opener.textContent = 'abrir';
    const panel = document.createElement('div');
    panel.tabIndex = -1;
    panel.innerHTML = '<button type="button">primeiro</button><button type="button">último</button>';
    document.body.append(opener, panel);
    opener.focus();

    let closed = false;
    const release = bindDialog(panel, () => {
      closed = true;
    });
    const buttons = [...panel.querySelectorAll('button')];
    const first = buttons[0];
    const last = buttons[1];
    if (!first || !last) throw new Error('botões do diálogo');

    expect(document.activeElement).toBe(first);
    expect(document.body.style.overflow).toBe('hidden');

    last.focus();
    press('Tab');
    expect(document.activeElement).toBe(first);

    press('Tab', true);
    expect(document.activeElement).toBe(last);

    press('Escape');
    expect(closed).toBe(true);
    release();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(opener);
  });

  it('mantém o foco no painel quando não há o que focar', () => {
    const panel = document.createElement('div');
    panel.tabIndex = -1;
    document.body.append(panel);
    const release = bindDialog(panel, () => undefined);
    expect(document.activeElement).toBe(panel);
    press('Tab');
    expect(document.activeElement).toBe(panel);
    release();
  });
});
