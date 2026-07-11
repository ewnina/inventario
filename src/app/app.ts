import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { FooterComponent } from './layout/footer/footer.component';
import { ToastComponent } from "./ui";
import { SidebarService } from './services/sidebar.service';
import { filter } from 'rxjs';
import { SessionExpiredModalComponent } from '@ui/session-expired/session-expired-modal.component';



@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, ToastComponent, SessionExpiredModalComponent, SidebarComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly router = inject(Router);
  public sidebarService = inject(SidebarService);

  readonly isLoginRoute = signal(this.router.url.startsWith('/login'));

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.isLoginRoute.set(event.urlAfterRedirects.startsWith('/login')));
  }
}

