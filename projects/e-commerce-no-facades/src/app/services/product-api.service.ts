import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductApi {
  private products: Product[] = [
    {
      id: '1',
      name: 'Wireless Headphones',
      price: 99.99,
      category: 'electronics',
      description: 'Premium wireless headphones with noise cancellation',
      inStock: true,
      imageUrl: 'https://via.placeholder.com/300'
    },
    {
      id: '2',
      name: 'Smart Watch',
      price: 299.99,
      category: 'electronics',
      description: 'Feature-rich smartwatch with health tracking',
      inStock: true,
      imageUrl: 'https://via.placeholder.com/300'
    },
    {
      id: '3',
      name: 'Laptop Stand',
      price: 49.99,
      category: 'accessories',
      description: 'Ergonomic aluminum laptop stand',
      inStock: false,
      imageUrl: 'https://via.placeholder.com/300'
    }
  ];

  getProduct(id: string): Observable<Product> {
    const product = this.products.find(p => p.id === id);

    if (!product) {
      return throwError(() => new Error('Product not found')).pipe(delay(500));
    }

    return of(product).pipe(delay(800));
  }

  checkStock(productId: string): Observable<number> {
    const product = this.products.find(p => p.id === productId);

    if (!product) {
      return throwError(() => new Error('Product not found')).pipe(delay(300));
    }

    const stock = product.inStock ? Math.floor(Math.random() * 50) + 10 : 0;
    return of(stock).pipe(delay(600));
  }
}
