import { Injectable, signal } from '@angular/core';

export type SidebarState = 'open' | 'mini' | 'closed';
export type ScreenSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private state = signal<SidebarState>('open');
  isMobile = signal(false);
  screenSize = signal<ScreenSize>('lg');

  state$ = this.state.asReadonly();
  isMobile$ = this.isMobile.asReadonly();
  screenSize$ = this.screenSize.asReadonly();

  private readonly BREAKPOINTS = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536
  } as const;

  constructor() {
    if (typeof window !== 'undefined') {
      this.checkScreenSize();
      window.addEventListener('resize', this.onResize.bind(this));
    }
  }

  private onResize(): void {
    const prevScreen = this.screenSize();
    this.checkScreenSize();
    const currScreen = this.screenSize();

    if (prevScreen !== currScreen) {
      this.handleScreenChange(prevScreen, currScreen);
    }
  }

  private checkScreenSize(): void {
    const width = window.innerWidth;
    let size: ScreenSize = 'xs';

    if (width >= this.BREAKPOINTS['2xl']) {
      size = '2xl';
    } else if (width >= this.BREAKPOINTS.xl) {
      size = 'xl';
    } else if (width >= this.BREAKPOINTS.lg) {
      size = 'lg';
    } else if (width >= this.BREAKPOINTS.md) {
      size = 'md';
    } else if (width >= this.BREAKPOINTS.sm) {
      size = 'sm';
    }

    this.screenSize.set(size);
    this.isMobile.set(width < this.BREAKPOINTS.md);
  }

  private handleScreenChange(_prev: ScreenSize, curr: ScreenSize): void {
    if (curr === 'xs' || curr === 'sm') {
      this.state.set('closed');
    } else if (curr === 'md') {
      this.state.set('mini');
    } else {
      this.state.set('open');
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

  open(): void {
    this.state.set('open');
  }

  mini(): void {
    this.state.set('mini');
  }

  close(): void {
    this.state.set('closed');
  }
}
