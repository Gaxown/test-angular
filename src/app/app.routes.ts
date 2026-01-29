import { Routes } from '@angular/router';
import { permissionGuard } from './core/guards/permission.guard';
import { ADMIN_ENTRY_PERMISSIONS } from './core/auth/permission.constants';
import { ForbiddenComponent } from './shared/forbidden/forbidden.component';
import { authGuard } from './core/guards/auth.guard';
import { AppLayoutComponent } from './shared/layouts/app-layout/app-layout.component';
import { SupplierManagementComponent } from './features/suppliers/supplier-management.component';
import { ProfileComponent } from './features/profile/profile.component';
import { ProductManagementComponent } from './features/products/product-management.component';
import { OrderManagementComponent } from './features/orders/order-management.component';
import { LandingComponent } from './features/landing/landing.component';
import {NotFound} from './shared/not-found/not-found';


export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: '',
    component: LandingComponent,
    pathMatch: 'full'
  },
  {
    path: 'forbidden',
    component: ForbiddenComponent
  },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        loadChildren: () =>
          import('./features/admin/admin.routes').then(m => m.adminRoutes),
        canActivate: [permissionGuard(ADMIN_ENTRY_PERMISSIONS, { mode: 'any' })]
      },
      {
        path: 'profile',
        component: ProfileComponent
      },
      {
        path: 'suppliers',
        component: SupplierManagementComponent,
        canActivate: [permissionGuard(['FOURNISSEUR_READ'])]
      },
      {
        path: 'products',
        component: ProductManagementComponent,
        canActivate: [permissionGuard(['PRODUIT_READ'])]
      },
      {
        path: 'orders',
        component: OrderManagementComponent,
        canActivate: [permissionGuard(['COMMANDE_READ'])]
      },
      {
        path: '',
        redirectTo: 'profile',
        pathMatch: 'full'
      },
      {
        path: '**',
        component: NotFound
      }
    ]
  }
];
