import { Component, input } from '@angular/core';
import {
  Directive,
 
  effect,
  inject,
  TemplateRef,
  ViewContainerRef,
  ComponentRef
} from '@angular/core';

@Component({
  selector: 'app-table-loading-row',
  template: `
    <tr>
      <td colspan="7" class="px-4 w-full py-8 text-center text-sm text-gray-500">
        <div class="flex items-center justify-center py-8 text-gray-500">
          <svg class="animate-spin w-6 h-6 mr-3 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          {{ message() }}
        </div>
      </td>
    </tr>
  `
})
class TableLoadingRowComponent {
  colspan = input(1);
  message = input('Cargando datos...');
}


@Directive({
  selector: '[appTableLoading]'
})
export class TableLoadingDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private loadingRef: ComponentRef<TableLoadingRowComponent> | null = null;

  appTableLoading = input.required<boolean>();
  appTableLoadingColspan = input(7);
  appTableLoadingMessage = input('Cargando datos...');

  constructor() {
    effect(() => {
      const isLoading = this.appTableLoading();
      const colspan = this.appTableLoadingColspan();
      const message = this.appTableLoadingMessage();

      this.viewContainer.clear();
      this.loadingRef = null;

      if (isLoading) {
        this.loadingRef = this.viewContainer.createComponent(TableLoadingRowComponent);
        this.loadingRef.setInput('colspan', colspan);
        this.loadingRef.setInput('message', message);
      } else {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}