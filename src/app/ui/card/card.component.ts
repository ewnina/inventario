import { Component, Input, Output, EventEmitter, ContentChild, AfterContentInit, signal, Directive } from '@angular/core';
import { IconComponent } from '../../shared/icon/icon.component';

// 👇 Directiva marcador, solo para poder detectar la proyección
@Directive({
  selector: '[cardFooter]',
  standalone: true
})
export class CardFooterDirective {}

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [IconComponent], // 👈 agregado aquí
  template: `
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

      @if (showHeader) {
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-100">
          <h3 class="text-lg font-semibold text-gray-800 truncate">{{ title }}</h3>
          @if (showClose) {
            <button (click)="onClose()"
                    class="p-1.5 -mr-1.5 rounded-full cursor-pointer bg-gray-200 hover:bg-gray-300 text-gray-500 hover:text-gray-800  transition-colors shrink-0">
              <app-icon name="x-mark" size="sm" />
            </button>
          }
        </div>
      }

      <div class="p-6">
        <ng-content select="[cardBody]"></ng-content>
      </div>

      @if (hasFooter()) {
        <div class="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
          <ng-content select="[cardFooter]"></ng-content>
        </div>
      }

    </div>
  `,
})
export class CardComponent implements AfterContentInit {
  @Input() title = '';
  @Input() showHeader = true;
  @Input() showClose = true;

  @Output() closed = new EventEmitter<void>();

  // ✅ Ahora sí detecta correctamente el atributo [cardFooter]
  @ContentChild(CardFooterDirective) cardFooterContent?: CardFooterDirective;
  hasFooter = signal(false);

  ngAfterContentInit(): void {
    this.hasFooter.set(!!this.cardFooterContent);
  }

  onClose(): void {
    this.closed.emit();
  }
}