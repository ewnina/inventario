

import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./layout/pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },

  {
    path: 'brands',
    loadComponent: () => import('./layout/pages/brands/brands-list.component').then(m => m.BrandsListComponent)
  },
  {
    path: 'sites',
    loadComponent: () => import('./layout/pages/sites/sites-list.component').then(m => m.SitesListComponent)
  },

    {
      path: 'locations',
      loadComponent: () => import('./layout/pages/locations/locations-list.component').then(m => m.LocationsListComponent)
    },


    {
      path: 'attributes',
      loadComponent: () => import('./layout/pages/asset-type-attributes/asset-type-attributes-form.component').then(m => m.AssetTypeAttributesFormComponent)
    },


  {
    path: 'assettypes',
    loadComponent: () => import('./layout/pages/asset-types/asset-types-list.component').then(m => m.AssetTypesListComponent)
  },

  
  {
    path: 'inventory',
    loadComponent: () => import('./layout/pages/asset-inventory/asset-inventory-list.component').then(m => m.AssetInventoryListComponent)
  },

  
  {
    path: 'vendors',
    loadComponent: () => import('./layout/pages/vendors/vendors-list.component').then(m => m.VendorsListComponent)
  },

  {
    path: 'employees',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/pages/employees/employees-list.component').then(m => m.EmployeesListComponent)
  },

   {
    path: 'asvensettypes',
    loadComponent: () => import('./layout/pages/asset-types/asset-types-list.component').then(m => m.AssetTypesListComponent)
  },
  {
    path: 'parentorgs',
    loadComponent: () => import('./layout/pages/parent-orgs/parent-orgs-list.component').then(m => m.ParentOrgsListComponent)
  },
  {
    path: 'models',
    loadComponent: () => import('./layout/pages/models/models-list.component').then(m => m.ModelsListComponent)
  },
  {
    path: 'users',
    canActivate: [authGuard],
    data: { roles: ['admin'] }, // Solo admins pueden gestionar usuarios
    loadComponent: () => import('./layout/pages/users/users-list.component').then(m => m.UsersListComponent)
  },
  {
    path: 'departments',
    canActivate: [authGuard],
    data: { roles: ['admin'] }, // Solo admins pueden gestionar departamentos
    loadComponent: () => import('./layout/pages/departments/departments-list.component').then(m => m.DepartmentsListComponent)
  },
  {
    path: 'ui-demo',
    canActivate: [authGuard],
    data: { title: 'UI Demo', roles: ['admin', 'user'] },
    loadComponent: () => import('./layout/pages/ui-demo/ui-demo.component').then(m => m.UiDemoComponent)
  },
  {
    path: 'roles',
    canActivate: [authGuard],
    data: { roles: ['admin'] },
    loadComponent: () => import('./layout/pages/roles/roles-list.component').then(m => m.RolesListComponent)
  },
  {
    path: 'profiles',
    canActivate: [authGuard],
    data: { roles: ['admin'] },
    loadComponent: () => import('./layout/pages/profiles/profiles-list.component').then(m => m.ProfilesListComponent)
  },
  { path: '**', redirectTo: 'login' }
];