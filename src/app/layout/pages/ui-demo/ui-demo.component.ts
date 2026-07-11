import { Component, signal, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { AutocompleteComponent } from '../../../ui/autocomplete/autocomplete.component';
import { ParentOrgsService } from '@services/parent-orgs.service';
import { UsersService } from '@services/users.service';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-ui-demo',
  standalone: true,
  imports: [AutocompleteComponent, ButtonActionComponent, ReactiveFormsModule, JsonPipe],
  template: `
  
    <div class="space-y-8">

  <!-- Page header -->
  <div>
    <h1 class="text-2xl font-bold text-gray-800">UI Components</h1>
    <p class="text-gray-500 text-sm mt-1">AutoComplete, ButtonAction, and Toast components built with Tailwind CSS.</p>
  </div>

  <!-- ==================== AUTO COMPLETE ==================== -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
      <h2 class="text-lg font-semibold text-gray-800">AutoComplete</h2>
      <p class="text-sm text-gray-500 mt-0.5">Async REST search, keyboard navigation, ControlValueAccessor, ARIA.</p>
    </div>
    <div class="p-6 space-y-6">

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Async REST — Parent Orgs</label>
          <app-autocomplete
            [searchFn]="parentOrgSearch"
            [config]="{ searchFn: parentOrgSearch, displayFn: parentOrgDisplay, debounceMs: 300, minChars: 1 }"
            placeholder="Search parent orgs..."
            (itemSelected)="onParentOrgSelected($event)" />
          @if (selectedParentOrg()) {
            <div class="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
              <span class="font-medium text-blue-800">{{ selectedParentOrg()?.parentName }}</span>
              <span class="text-blue-600 ml-2">ID: {{ selectedParentOrg()?.id }}</span>
            </div>
          }
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Async REST — Users</label>
          <app-autocomplete
            [searchFn]="userSearch"
            [config]="{ searchFn: userSearch, displayFn: userDisplay, debounceMs: 400, minChars: 2 }"
            placeholder="Search users (min 2 chars)..."
            (itemSelected)="onUserSelected($event)" />
          @if (selectedUser()) {
            <div class="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
              <span class="font-medium text-green-800">{{ selectedUser()?.displayName }}</span>
              <span class="text-green-600 ml-2">@{{ selectedUser()?.userName }}</span>
            </div>
          }
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Reactive Forms (CVA)</label>
          <app-autocomplete
            [formControl]="autocompleteControl"
            [searchFn]="parentOrgSearch"
            placeholder="Select parent org..." />
          <div class="mt-2 text-xs text-gray-500">
            Form value: <code class="text-blue-600">{{ autocompleteControl.value | json }}</code>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Disabled State</label>
          <app-autocomplete
            [searchFn]="parentOrgSearch"
            placeholder="Disabled autocomplete..."
            [disabled]="true" />
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">No Results</label>
          <app-autocomplete
            [searchFn]="emptySearch"
            placeholder="This always returns empty..."
            noResultsMessage="Nothing found for your query" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Min Chars & Slow Network</label>
          <app-autocomplete
            [searchFn]="slowSearch"
            [config]="slowSearchConfig"
            placeholder="Type 3+ chars to search..."
            noResultsMessage="No matches" />
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== BUTTON ACTION ==================== -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
      <h2 class="text-lg font-semibold text-gray-800">ButtonAction</h2>
      <p class="text-sm text-gray-500 mt-0.5">Variants, sizes, icons, loading states, and disabled.</p>
    </div>
    <div class="p-6 space-y-8">

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Variants</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Primary"   variant="primary"   (buttonClick)="ToastService.info('Primary', 'Clicked!')" />
          <app-button-action label="Secondary" variant="secondary" (buttonClick)="ToastService.info('Secondary', 'Clicked!')" />
          <app-button-action label="Success"   variant="success"   (buttonClick)="ToastService.success('Success', 'Clicked!')" />
          <app-button-action label="Danger"    variant="danger"    (buttonClick)="ToastService.error('Danger', 'Clicked!')" />
          <app-button-action label="Warning"   variant="warning"   (buttonClick)="ToastService.warning('Warning', 'Clicked!')" />
          <app-button-action label="Ghost"     variant="ghost"     (buttonClick)="ToastService.info('Ghost', 'Clicked!')" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Sizes</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Extra Small" variant="primary" size="xs" />
          <app-button-action label="Small"       variant="primary" size="sm" />
          <app-button-action label="Medium"      variant="primary" size="md" />
          <app-button-action label="Large"       variant="primary" size="lg" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">With Icons</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Add User"    variant="primary"   iconLeft="plus"           (buttonClick)="ToastService.success('Add', 'User form opened')" />
          <app-button-action label="Download"    variant="success"   iconLeft="arrow-down"     (buttonClick)="ToastService.success('Download', 'File downloading...')" />
          <app-button-action label="Delete"      variant="danger"    iconLeft="trash"          (buttonClick)="ToastService.error('Delete', 'Item deleted')" />
          <app-button-action label="Next"        variant="secondary" iconRight="chevron-right" />
          <app-button-action label="Previous"    variant="secondary" iconLeft="chevron-left"   />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Icon Only</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Edit"     variant="primary"   [iconOnly]="true" iconLeft="pencil"           size="sm" />
          <app-button-action label="Delete"   variant="danger"    [iconOnly]="true" iconLeft="trash"            size="sm" />
          <app-button-action label="View"     variant="secondary" [iconOnly]="true" iconLeft="eye"              size="sm" />
          <app-button-action label="Settings" variant="ghost"     [iconOnly]="true" iconLeft="cog"              size="sm" />
          <app-button-action label="Add"      variant="success"   [iconOnly]="true" iconLeft="plus"             size="md" />
          <app-button-action label="Search"   variant="secondary" [iconOnly]="true" iconLeft="magnifying-glass" size="lg" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Loading States</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action [label]="isSaving() ? 'Saving...' : 'Save Record'"  variant="primary"  [loading]="isSaving()"  iconLeft="document-text" (buttonClick)="handleSave()" />
          <app-button-action [label]="isDeleting() ? 'Deleting...' : 'Delete'"   variant="danger"   [loading]="isDeleting()" iconLeft="trash"        (buttonClick)="handleDelete()" />
          <app-button-action [label]="isLoadingData() ? 'Loading...' : 'Load Data'" variant="secondary" [loading]="isLoadingData()" iconLeft="chart-bar" (buttonClick)="handleLoad()" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Disabled & Full Width</h3>
        <div class="max-w-md space-y-3">
          <app-button-action label="Disabled Primary"   variant="primary"   [disabled]="true"  [fullWidth]="true" />
          <app-button-action label="Disabled Danger"    variant="danger"    [disabled]="true"  [fullWidth]="true" />
          <app-button-action label="Full Width Button"  variant="success"   iconLeft="shield-check" [fullWidth]="true" (buttonClick)="ToastService.success('Done', 'Full width clicked')" />
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== TOAST ==================== -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
      <h2 class="text-lg font-semibold text-gray-800">Toast Notifications</h2>
      <p class="text-sm text-gray-500 mt-0.5">Programmatic toasts with auto-dismiss, progress bar, and stacking.</p>
    </div>
    <div class="p-6 space-y-8">

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Trigger Toasts</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Success" variant="success"   iconLeft="shield-check" (buttonClick)="ToastService.success('Success', 'Operation completed successfully.')" />
          <app-button-action label="Error"   variant="danger"    iconLeft="x-mark"       (buttonClick)="ToastService.error('Error', 'Something went wrong. Please try again.')" />
          <app-button-action label="Warning" variant="warning"   iconLeft="bell"         (buttonClick)="ToastService.warning('Warning', 'Your session will expire soon.')" />
          <app-button-action label="Info"    variant="primary"   iconLeft="envelope"     (buttonClick)="ToastService.info('Information', 'A new version is available.')" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Special</h3>
        <div class="flex flex-wrap items-center gap-3">
          <app-button-action label="Show All Types"  variant="secondary" iconLeft="plus"      (buttonClick)="showAllToasts()" />
          <app-button-action label="Sticky Toast"    variant="secondary" iconLeft="eye"       (buttonClick)="showStickyToast()" />
          <app-button-action label="Close All"       variant="danger"    iconLeft="x-mark"    (buttonClick)="ToastService.closeAll()" />
        </div>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">Position</h3>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">.
          @for (pos of ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']; track pos) {
            <app-button-action [label]="pos" variant="ghost" size="sm" (buttonClick)="changePosition(pos)" />
          }
        </div>
      </div>

      <div class="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">ToastService API</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono">
          <div>
            <p class="text-blue-600">ToastService.success(title, msg?, duration?)</p>
            <p class="text-blue-600 mt-1">ToastService.error(title, msg?, duration?)</p>
            <p class="text-blue-600 mt-1">ToastService.warning(title, msg?, duration?)</p>
            <p class="text-blue-600 mt-1">ToastService.info(title, msg?, duration?)</p>
          </div>
          <div>
            <p class="text-blue-600">ToastService.show({{ '{' }} type, title, message, duration, closable {{ '}' }})</p>
            <p class="text-blue-600 mt-1">ToastService.close(id: string)</p>
            <p class="text-blue-600 mt-1">ToastService.closeAll()</p>
            <p class="text-blue-600 mt-1">ToastService.setPosition('top-right' | ...)</p>
          </div>
        </div>
        <p class="text-xs text-gray-500 mt-3">Set duration to 0 for a sticky (non-auto-dismissing) toast.</p>
      </div>
    </div>
  </section>

</div>

      `
      
    })
export class UiDemoComponent {

  ToastService = ToastService;
  isSaving = signal(false);
  isDeleting = signal(false);
  isLoadingData = signal(false);

  private parentOrgsService = inject(ParentOrgsService);
  private usersService = inject(UsersService);

  selectedParentOrg = signal<any | null>(null);
  selectedUser = signal<any | null>(null);

  autocompleteControl = new FormControl(null);

  // ── Real async search fns ──────────────────────────

  parentOrgSearch = (query: string): Promise<any[]> => {
    return this.parentOrgsService.loadAllFlat().then(orgs =>
      orgs.filter(o => o.parentName.toLowerCase().includes(query.toLowerCase()))
    );
  };

  parentOrgDisplay = (item: any): string => item?.parentName ?? '';

  userSearch = async (query: string): Promise<any[]> => {
    await this.usersService.loadAll();
    const users = this.usersService.users();
    const q = query.toLowerCase();
    return users.filter(u =>
      (u.displayName?.toLowerCase().includes(q) ?? false) ||
      (u.userName?.toLowerCase().includes(q) ?? false) ||
      (u.email?.toLowerCase().includes(q) ?? false)
    );
  };

  userDisplay = (item: any): string => item?.displayName ?? '';

  // ── Demo / testing fns ─────────────────────────────

  emptySearch = (_query: string): Promise<any[]> => {
    return new Promise(resolve => setTimeout(() => resolve([]), 500));
  };

  slowSearch = (query: string): Promise<any[]> => {
    const products = [
      { name: 'Wireless Headphones Pro' },
      { name: 'Smart Watch Ultra' },
      { name: 'Laptop Stand Adjustable' },
      { name: 'Mechanical Keyboard RGB' },
      { name: 'USB-C Hub 7-in-1' },
      { name: 'Webcam 4K Ultra HD' },
      { name: 'Wireless Mouse Ergonomic' },
      { name: 'Monitor Light Bar' }
    ];
    const q = query.toLowerCase();
    return new Promise(resolve =>
      setTimeout(() => {
        resolve(products.filter(p => p.name.toLowerCase().includes(q)));
      }, 1200)
    );
  };

  slowSearchConfig = {
    searchFn: this.slowSearch,
    displayFn: (x: any) => x.name,
    minChars: 3
  };

  // ── Handlers ───────────────────────────────────────

  onParentOrgSelected(org: any): void {
    this.selectedParentOrg.set(org);
    if (org) {
      ToastService.info('Selected', `${org.parentName} (ID: ${org.id})`, 3000);
    }
  }

  onUserSelected(user: any): void {
    this.selectedUser.set(user);
    if (user) {
      ToastService.success('User Found', `${user.displayName} (@${user.userName})`, 3000);
    }
  }

  async handleSave(): Promise<void> {
    this.isSaving.set(true);
    await this.delay(2000);
    this.isSaving.set(false);
    ToastService.success('Saved', 'Record has been saved successfully.');
  }

  async handleDelete(): Promise<void> {
    this.isDeleting.set(true);
    await this.delay(1500);
    this.isDeleting.set(false);
    ToastService.error('Deleted', 'Record has been removed.');
  }

  async handleLoad(): Promise<void> {
    this.isLoadingData.set(true);
    await this.delay(2500);
    this.isLoadingData.set(false);
    ToastService.warning('Warning', 'Data loaded with some warnings.');
  }

  showAllToasts(): void {
    ToastService.success('Success', 'Operation completed successfully.', 6000);
    setTimeout(() => ToastService.error('Error', 'Something went wrong.', 6000), 200);
    setTimeout(() => ToastService.warning('Warning', 'Please check your input.', 6000), 400);
    setTimeout(() => ToastService.info('Info', 'Here is some useful information.', 6000), 600);
  }

  showStickyToast(): void {
    ToastService.show({
      type: 'info',
      title: 'Sticky Toast',
      message: 'This toast will not auto-close. Click the X to dismiss.',
      duration: 0,
      closable: true
    });
  }

  changePosition(pos: string): void {
    ToastService.setPosition(pos as any);
    ToastService.info('Position Changed', `Toasts now appear at: ${pos}`, 2000);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}