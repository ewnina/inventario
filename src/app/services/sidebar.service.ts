import { Injectable, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export type SidebarState = 'open' | 'mini' | 'closed';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private state = signal<SidebarState>('open');
  isMobile = signal(false);

  state$ = this.state.asReadonly();
  isMobile$ = this.isMobile.asReadonly();

  private readonly BREAKPOINT = 1024;

  constructor(private destroyRef: DestroyRef) {
    if (typeof window !== 'undefined') {
      this.checkMobile();
      window.addEventListener('resize', () => this.checkMobile());
    }
  }

  private checkMobile(): void {
    const mobile = window.innerWidth < this.BREAKPOINT;
    this.isMobile.set(mobile);
    if (mobile && this.state() === 'mini') {
      this.state.set('closed');
    }
  }

  toggle(): void {
    const current = this.state();
    if (this.isMobile()) {
      this.state.set(current === 'open' ? 'closed' : 'open');
    } else {
      const next: Record<SidebarState, SidebarState> = {
        open: 'mini',
        mini: 'closed',
        closed: 'open'
      };
      this.state.set(next[current]);
    }
  }

  closeMobile(): void {
    if (this.isMobile()) {
      this.state.set('closed');
    }
  }
}
