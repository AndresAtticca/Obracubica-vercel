import { Routes } from '@angular/router';
import {authGuard} from "./shared/auth/auth.guard";
import {AppRole} from "./shared/auth/app-permissions";
import {roleGuard} from "./shared/auth/role.guard";

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/page-auth/page-auth.component').then(m => m.PageAuthComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./pages/page-auth/page-auth.component').then(m => m.PageAuthComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./pages/page-auth/page-auth.component').then(m => m.PageAuthComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/page-home/page-home.component').then(m => m.PageHomeComponent)
      },
      {
        path: 'detail/:modelId',
        loadComponent: () => import('./pages/page-model-detail/page-model-detail.component').then(m => m.PageModelDetailComponent)
      },
      {
        path: 'reports/:modelId',
        loadComponent: () => import('./pages/page-model-report/page-model-report.component').then(m => m.PageModelReportComponent)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'admin',
    data: {
      roles: [AppRole.ADMIN],
      titleTranslationKey: 'routes.main.company',
    },
    canActivate: [authGuard, roleGuard],
    loadComponent: async () =>
        (await import('./layout/admin-layout/admin-layout.component'))
            .AdminLayoutComponent,
    children: [
      {
        path: 'models',
        loadComponent: () => import('./pages/admin/admin-page-models/admin-page-models.component').then(m => m.AdminPageModelsComponent)
      },
      {
        path: 'models/:modelId',
        loadComponent: () => import('./pages/admin/admin-page-model-detail/admin-page-model-detail.component').then(m => m.AdminPageModelDetailComponent)
      },
      {
        path: 'zones',
        loadComponent: () => import('./pages/admin/admin-page-zones/admin-page-zones.component').then(m => m.AdminPageZonesComponent)
      },
      {
        path: 'variables',
        loadComponent: () => import('./pages/admin/admin-page-variables/admin-page-variables.component').then(m => m.AdminPageVariablesComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/admin/admin-page-users/admin-page-users.component').then(m => m.AdminPageUsersComponent)
      },
      {
        path: '',
        redirectTo: 'models',
        pathMatch: 'full'
      }
    ],
  },
  {
    path: '**',
    redirectTo: ''
  }
];
