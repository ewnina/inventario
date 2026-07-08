import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { IconComponent } from '../../shared/icon/icon.component';
import { MenuItem } from '../../models/menu-item.model';
import { filter } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  imports: [IconComponent, RouterModule],
  templateUrl: './sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);
  
  menuItems: MenuItem[] = [
    { label: 'MAIN NAVIGATION', isHeader: true },
    {
      label: 'Dashboard', icon: 'home', route: '/'
    },
    {
      label: 'Users', icon: 'users', route: '/users',
      badge: { text: '6', color: 'bg-blue-500' }
    },
    {
      label: 'UI Demo', icon: 'cube', route: '/ui-demo1'
    },
    {
      label: 'Data Base', icon: 'cog',
      children: [
        { separator: true,
         label: 'Brands', icon: 'cube', route: '/brands' },
        {
          label: 'Models', icon: 'document-text', route: '/models',
          badge: { text: '3', color: 'bg-red-500' }
        },
        { separator: true, label: 'Assest Type', icon: 'document-text', route: '/assettypes' },
        { label: 'Assest Type Attibutes', icon: 'document-text', route: '/attributes' }
      ]
    },
    {
      label: 'Mailbox', icon: 'envelope', route: '/mailbox',
      badge: { text: '12', color: 'bg-yellow-500' }
    },
    {
      label: 'Pages', icon: 'document-text', route: '/pages'
    },
    { label: 'LABELS', isHeader: true },
    {
      label: 'Important', icon: 'circle', route: '/labels/important',
      badge: { text: '', color: 'bg-red-500' }
    },
    {
      label: 'Warning', icon: 'circle', route: '/labels/warning',
      badge: { text: '', color: 'bg-yellow-500' }
    },
    {
      label: 'Information', icon: 'circle', route: '/labels/information',
      badge: { text: '', color: 'bg-blue-500' }
    }
  ];


    ngOnInit(): void {
    this.updateExpandedState(this.router.url);

    // ✅ También recalcula cada vez que cambias de ruta (navegación SPA normal)
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => {
        this.updateExpandedState(event.urlAfterRedirects);
      });
  }

  expandedItems = signal<Set<number>>(new Set());
  readonly sidebarService = inject(SidebarService);

   toggleMenu(item: MenuItem): void {
    item.expanded = !item.expanded;
  }

  sidebarClasses = computed(() => {
    const state = this.sidebarService.state$();
    const mobile = this.sidebarService.isMobile$();

    if (mobile) {
      // On mobile: fixed overlay, slides in/out
      const base = 'fixed top-0 left-0 h-full z-50 transition-all duration-300 flex flex-col bg-gray-900 shadow-lg w-64';
      return state === 'open' ? `${base} translate-x-0` : `${base} -translate-x-full`;
    }

    // On desktop: part of flex flow, width-based transition (no fixed)
    const base = 'sidebar-scroll relative h-full transition-all duration-300 flex flex-col bg-gray-900 shadow-lg overflow-hidden shrink-0';
    switch (state) {
      case 'open':   return `${base} w-64`;
      case 'mini':   return `${base} w-20`;
      case 'closed': return `${base} w-0`;
    }
  });

  isMini = computed(() => !this.sidebarService.isMobile$() && this.sidebarService.state$() === 'mini');
  showText = computed(() => !this.isMini());

  toggleExpand(index: number): void {
    const current = new Set(this.expandedItems());
    if (current.has(index)) {
      current.delete(index);
    } else {
      current.add(index);
    }
    this.expandedItems.set(current);
  }

 
  private updateExpandedState(currentUrl: string): void {
    const expandedIndexes = new Set<number>();

    this.menuItems.forEach((item, index) => {
      if (item.children?.some(child => child.route === currentUrl)) {
        expandedIndexes.add(index);
      }
    });

    this.expandedItems.set(expandedIndexes);
  }

  isExpanded(index: number): boolean {
    return this.expandedItems().has(index);
  }

  toggleSidebar(): void {
    this.sidebarService.toggle();
  }

  getToggleIcon(): string {
    const state = this.sidebarService.state$();
    const mobile = this.sidebarService.isMobile$();

    if (mobile) {
      return state === 'open' ? 'x-mark' : 'menu';
    }

    switch (state) {
      case 'open':   return 'chevron-left';
      case 'mini':   return 'chevron-right';
      case 'closed': return 'menu';
    }
  }
}