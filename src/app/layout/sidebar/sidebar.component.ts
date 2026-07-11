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
    { label: 'Dashboard', icon: 'home', route: '/' },
    {
      label: 'Assets', icon: 'cube',
      children: [
        { label: 'Asset Types', icon: 'document-text', route: '/assettypes' },
        { label: 'Type Attributes', icon: 'document-text', route: '/attributes' },
        { label: 'Inventory', icon: 'clipboard-document-list', route: '/inventory' },
        { label: 'Models', icon: 'document-duplicate', route: '/models' }
      ]
    },
    {
      label: 'Organization', icon: 'building-office',
      children: [
        { label: 'Sites', icon: 'map-pin', route: '/sites' },
        { label: 'Locations', icon: 'map', route: '/locations' },
        { label: 'Departments', icon: 'user-group', route: '/departments' },
        { label: 'Parent Orgs', icon: 'academic-cap', route: '/parentorgs' }
      ]
    },
    {
      label: 'Catalogs', icon: 'library',
      children: [
        { label: 'Brands', icon: 'tag', route: '/brands' },
        { label: 'Vendors', icon: 'truck', route: '/vendors' }
      ]
    },
    { label: 'ADMINISTRATION', isHeader: true },
    { label: 'Employees', icon: 'briefcase', route: '/employees' },
    { label: 'Users', icon: 'users', route: '/users' },
    { label: 'Roles', icon: 'shield-check', route: '/roles' },
    { label: 'Profiles', icon: 'identification', route: '/profiles' },
    { label: 'DEVELOPMENT', isHeader: true },
    { label: 'UI Demo', icon: 'beaker', route: '/ui-demo' }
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
      const base = 'fixed top-0 left-0 h-full z-50 transition-all duration-300 flex flex-col bg-gray-900 shadow-lg w-64';
      return state === 'open' ? `${base} translate-x-0` : `${base} -translate-x-full`;
    }

    const base = 'sidebar-scroll relative h-full transition-all duration-300 flex flex-col bg-gray-900 shadow-lg overflow-hidden shrink-0';
    switch (state) {
      case 'open':   return `${base} w-64`;
      case 'mini':   return `${base} w-20`;
      case 'closed': return `${base} w-0`;
    }
  });

  isMini = computed(() => !this.sidebarService.isMobile$() && this.sidebarService.state$() === 'mini');
  showText = computed(() => !this.isMini() && this.sidebarService.state$() !== 'closed');
  showOverlay = computed(() => this.sidebarService.isMobile$() && this.sidebarService.state$() === 'open');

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