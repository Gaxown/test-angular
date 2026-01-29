import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { AuthorizationService } from '../../../core/auth/authorization.service';
import { MENU_CONFIG } from '../../../core/config/menu.config';
import { IfCanDirective } from '../../directives/if-can.directive';
import { filterMenu, iconPath } from '../../utils/menu.utils';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IfCanDirective],
  templateUrl: './app-layout.component.html'
})
export class AppLayoutComponent {
  authService = inject(AuthService);
  authorization = inject(AuthorizationService);
  router = inject(Router);

  currentUser = this.authService.currentUser;
  menu = computed(() => filterMenu(MENU_CONFIG, this.authorization));
  iconPath = iconPath;

  onLogout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }

}
