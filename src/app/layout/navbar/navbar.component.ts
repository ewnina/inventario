import { Component, signal, computed, ElementRef, HostListener, inject, effect } from '@angular/core';
import { RouterModule } from '@angular/router';


import { AuthService } from '../../auth/auth.service';
import { SidebarService } from '@services/sidebar.service';
import { IconComponent } from '../../shared/icon/icon.component';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [IconComponent, RouterModule],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent {
  showUserMenu = signal(false);
  showNotifications = signal(false);
  showMobileSearch = signal(false);

  private authService = inject(AuthService);
  private sidebarService = inject(SidebarService);

  notifications = [
    { id: 1, title: 'New order received', time: '5 min ago', icon: 'shopping-cart', color: 'bg-blue-500' },
    { id: 2, title: 'User registered', time: '15 min ago', icon: 'user', color: 'bg-green-500' },
    { id: 3, title: 'Server alert', time: '1 hour ago', icon: 'bell', color: 'bg-red-500' },
    { id: 4, title: 'Payment confirmed', time: '3 hours ago', icon: 'document-text', color: 'bg-yellow-500' }
  ];

  // Read user signal from auth service
  user = this.authService.user$;

  // FIX: Use computed() instead of subscribe() to react to signal changes
  userInitials = computed(() => {
    const u = this.user();
    if (u?.displayName) {
      const parts = u.displayName.trim().split(/\s+/);
      return parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : parts[0].substring(0, 2).toUpperCase();
    }
    return 'U';
  });

  constructor(
    
    private elRef: ElementRef
  ) {

      effect(() => {
      this.sidebarService.state$();    // Tracks sidebar open/mini/closed
      this.sidebarService.isMobile$();  // Tracks window resize breakpoint
      
      // Close all navbar popups whenever layout changes
      this.showUserMenu.set(false);
      this.showNotifications.set(false);
      this.showMobileSearch.set(false);
    });

  }

 


  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target as Node)) {
      this.showUserMenu.set(false);
      this.showNotifications.set(false);
    }
  }

  toggleSidebar(): void {
    this.sidebarService.toggle();
  }

  toggleUserMenu(event: Event): void {
    event.stopPropagation();
    this.showNotifications.set(false);
    this.showUserMenu.update(v => !v);
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.showUserMenu.set(false);
    this.showNotifications.update(v => !v);
  }

  toggleMobileSearch(): void {
    this.showMobileSearch.update(v => !v);
  }

  handleLogout(): void {
    this.showUserMenu.set(false);
    this.authService.logout();
  }
}
