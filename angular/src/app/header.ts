import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { inputClass } from './lib/ui';
import { Cart } from './cart';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
})
export class Header {
  protected readonly cart = inject(Cart);
  protected readonly inputClass = inputClass;
  protected readonly term = signal('');
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly itemLabel = computed(() =>
    this.cart.count() === 1 ? '1 item' : `${this.cart.count()} itens`,
  );

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const path = this.router.url.split('?')[0] ?? '/';
      if (path === '/') {
        const next = params.get('q') ?? '';
        if (next !== this.term()) this.term.set(next);
      }
    });
  }

  protected onSearch(event: Event) {
    this.commit((event.target as HTMLInputElement).value);
  }

  protected clearSearch() {
    this.commit('');
  }

  private commit(value: string) {
    this.term.set(value);
    const path = this.router.url.split('?')[0] ?? '/';
    if (path === '/') {
      const params = { ...this.route.snapshot.queryParams };
      if (value) params['q'] = value;
      else delete params['q'];
      void this.router.navigate([], { queryParams: params, replaceUrl: true });
      return;
    }
    void this.router.navigate(['/'], { queryParams: value ? { q: value } : {} });
  }
}
