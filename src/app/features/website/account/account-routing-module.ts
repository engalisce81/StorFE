import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    // المسار الأب (على سبيل المثال 'auth' أو 'account')
    path: '', // سيفتح عند طلب /account
        loadComponent: () => import('./account/account').then(m => m.Account) ,
    children: [
     
      {
        path: 'login', // سيفتح عند طلب /account/login
        loadComponent: () => import('./login/login').then(m => m.Login)
      }
    
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountRoutingModule { }