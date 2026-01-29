import { Routes } from '@angular/router';
import { UserManagementComponent } from './components/user-management/user-management.component';

export const adminRoutes: Routes = [
  {
    path: 'users',
    component: UserManagementComponent
  },
  {
    path: '',
    redirectTo: 'stats',
    pathMatch: 'full'
  }
];
