import { Routes } from '@angular/router';
import { WebsiteLayout } from './layout/website-layout/website-layout/website-layout';

export const routes: Routes = [
    {
        path: '',
        component: WebsiteLayout,
        children: [
                { path: '', loadChildren: () => import('./features/website/home/home-module').then(m => m.HomeModule) },
                // { path: 'about', loadChildren: () => import('./features/website/about/about-module').then(m => m.AboutModule) },
                // { path: 'qa', loadChildren: () => import('./features/website/qa/qa-module').then(m => m.QaModule) },
                // { path: "contact", loadChildren: () => import('./features/website/contact/contact-module').then(m => m.ContactModule) },
                 { path: "account", loadChildren: () => import('./features/website/account/account-module').then(m => m.AccountModule) },

        ]
    },

   /* {
        path: 'dashboard',
        component:DashboardLayout,
        children:[
          { path: 'real-estate', loadChildren: () => import('./features/dashboard/real-estate/real-estate-module').then(m => m.RealEstateModule) },
          { path: 'consultations', loadChildren: () => import('./features/dashboard/consultation/consultation-module').then(m => m.ConsultationModule) },
          { path: 'verification', loadChildren: () => import('./features/dashboard/verification/verification-module').then(m => m.VerificationModule) },
          { path: 'favorite-ranking', loadChildren: () => import('./features/dashboard/favorite-ranking/favorite-ranking-module').then(m => m.FavoriteRankingModule) },
          { path: 'contributions', loadChildren: () => import('./features/dashboard/contribution/contribution-module').then(m => m.ContributionModule) },
        ]
    }*/
];
