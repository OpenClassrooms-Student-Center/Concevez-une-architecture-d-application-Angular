import { Routes } from '@angular/router';
import { ProductPage } from './components/product-page/product-page';

export const routes: Routes = [
  { path: '', redirectTo: '/product/1', pathMatch: 'full' },
  { path: 'product/:id', component: ProductPage }
];
