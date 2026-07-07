import { signal, computed } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type ToastPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';

export interface ToastData {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration: number;
  closable: boolean;
  removing: boolean;
  progress: number;
}

let nextId = 0;

const positionClasses: Record<ToastPosition, string> = {
  'top-right':     'top-4 right-4',
  'top-left':      'top-4 left-4',
  'bottom-right':  'bottom-4 right-4',
  'bottom-left':   'bottom-4 left-4',
  'top-center':    'top-4 left-1/2 -translate-x-1/2',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2'
};

const slideClasses: Record<ToastPosition, { enter: string; exit: string }> = {
  'top-right':     { enter: 'translate-x-0',    exit: 'translate-x-full' },
  'top-left':      { enter: 'translate-x-0',    exit: '-translate-x-full' },
  'bottom-right':  { enter: 'translate-x-0',    exit: 'translate-x-full' },
  'bottom-left':   { enter: 'translate-x-0',    exit: '-translate-x-full' },
  'top-center':    { enter: 'translate-y-0',    exit: '-translate-y-full' },
  'bottom-center': { enter: 'translate-y-0',    exit: 'translate-y-full' }
};

// Singleton pattern — shared across the app
const toasts = signal<ToastData[]>([]);
const position = signal<ToastPosition>('top-right');
const maxToasts = signal(5);
const timers = new Map<string, { timeout: any; interval: any }>();

function removeTimer(id: string): void {
  const t = timers.get(id);
  if (t) {
    clearTimeout(t.timeout);
    clearInterval(t.interval);
    timers.delete(id);
  }
}

function startTimer(toast: ToastData): void {
  removeTimer(toast.id);
  if (toast.duration <= 0) return;

  let elapsed = 0;
  const step = 50;
  const interval = setInterval(() => {
    elapsed += step;
    const pct = Math.min((elapsed / toast.duration) * 100, 100);
    toasts.update(arr => arr.map(t => t.id === toast.id ? { ...t, progress: pct } : t));
    if (elapsed >= toast.duration) {
      clearInterval(interval);
    }
  }, step);

  const timeout = setTimeout(() => {
    removeToast(toast.id);
  }, toast.duration);

  timers.set(toast.id, { timeout, interval });
}

function removeToast(id: string): void {
  removeTimer(id);
  // Start exit animation
  toasts.update(arr => arr.map(t => t.id === id ? { ...t, removing: true } : t));
  // Remove from DOM after transition
  setTimeout(() => {
    toasts.update(arr => arr.filter(t => t.id !== id));
  }, 300);
}

export const ToastService = {
  position$: position.asReadonly(),
  toasts$: toasts.asReadonly(),

  setPosition(p: ToastPosition): void {
    position.set(p);
  },

  setMaxToasts(n: number): void {
    maxToasts.set(n);
  },

  show(options: {
    type?: ToastType;
    title: string;
    message?: string;
    duration?: number;
    closable?: boolean;
  }): string {
    const id = `toast-${nextId++}`;
    const toast: ToastData = {
      id,
      type: options.type || 'info',
      title: options.title,
      message: options.message,
      duration: options.duration ?? 5000,
      closable: options.closable ?? true,
      removing: false,
      progress: 0
    };

    toasts.update(arr => {
      const updated = [...arr, toast];
      // Enforce max
      while (updated.length > maxToasts()) {
        const oldest = updated[0];
        removeTimer(oldest.id);
        updated.shift();
      }
      return updated;
    });

    startTimer(toast);
    return id;
  },

  success(title: string, message?: string, duration?: number): string {
    return this.show({ type: 'success', title, message, duration });
  },

  error(title: string, message?: string, duration?: number): string {
    return this.show({ type: 'error', title, message, duration });
  },

  warning(title: string, message?: string, duration?: number): string {
    return this.show({ type: 'warning', title, message, duration });
  },

  info(title: string, message?: string, duration?: number): string {
    return this.show({ type: 'info', title, message, duration });
  },

  close(id: string): void {
    removeToast(id);
  },

  closeAll(): void {
    const current = toasts();
    current.forEach(t => removeTimer(t.id));
    toasts.set([]);
  },

  getPositionClasses(): string {
    return positionClasses[position()] || positionClasses['top-right'];
  },

  getSlideClasses(): { enter: string; exit: string } {
    return slideClasses[position()] || slideClasses['top-right'];
  }
};