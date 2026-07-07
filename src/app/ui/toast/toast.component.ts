import { Component } from '@angular/core';
import { ToastService, ToastData, ToastType } from './toast.service';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [IconComponent, CommonModule],
  templateUrl: './toast.component.html',
})
export class ToastComponent {
  toasts = ToastService.toasts$;
  positionClasses = '';
  slideEnter = '';
  slideExit = '';

  private typeConfig: Record<ToastType, { icon: string; border: string; bg: string; progress: string }> = {
    success: { icon: 'shield-check',    border: 'border-l-green-500',   bg: 'bg-green-50',   progress: 'bg-green-500' },
    error:   { icon: 'x-mark',          border: 'border-l-red-500',     bg: 'bg-red-50',     progress: 'bg-red-500' },
    warning: { icon: 'bell',            border: 'border-l-yellow-500',  bg: 'bg-yellow-50',  progress: 'bg-yellow-500' },
    info:    { icon: 'envelope',        border: 'border-l-blue-500',    bg: 'bg-blue-50',    progress: 'bg-blue-500' }
  };

  constructor() {
    this.updatePositionClasses();
    // Watch for position changes via periodic check (simple approach without RxJS)
    setInterval(() => this.updatePositionClasses(), 200);
  }

  private updatePositionClasses(): void {
    this.positionClasses = ToastService.getPositionClasses();
    const slide = ToastService.getSlideClasses();
    this.slideEnter = slide.enter;
    this.slideExit = slide.exit;
  }

  getConfig(type: ToastType) {
    return this.typeConfig[type];
  }

  close(id: string): void {
    ToastService.close(id);
  }

  closeAll(): void {
    ToastService.closeAll();
  }

  getAnimationClasses(toast: ToastData): string {
    return toast.removing
      ? `opacity-0 ${this.slideExit} scale-95`
      : `opacity-100 ${this.slideEnter} scale-100`;
  }
}