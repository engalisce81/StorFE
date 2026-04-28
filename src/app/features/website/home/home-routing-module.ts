import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Home } from './home/home';

const routes: Routes = [
    {path:'' , component:Home},
    {path:'stores' , loadComponent: () => import('./store/store').then(m => m.Store)},
    {path:'price-types' , loadComponent: () => import('./price-type/price-type').then(m => m.PriceType)},
    {path:'products' , loadComponent: () => import('./product/product').then(m => m.Product)},


    

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HomeRoutingModule { }
