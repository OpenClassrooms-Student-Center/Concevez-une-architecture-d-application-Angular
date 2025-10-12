import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class RecommendationService {
  private recommendationsByCategory: Record<string, Product[]> = {
    electronics: [
      {
        id: '10',
        name: 'USB-C Cable',
        price: 19.99,
        category: 'electronics',
        description: 'High-speed USB-C charging cable',
        inStock: true,
        imageUrl: 'https://via.placeholder.com/200'
      },
      {
        id: '11',
        name: 'Phone Case',
        price: 24.99,
        category: 'electronics',
        description: 'Protective phone case with wireless charging support',
        inStock: true,
        imageUrl: 'https://via.placeholder.com/200'
      },
      {
        id: '12',
        name: 'Screen Protector',
        price: 14.99,
        category: 'electronics',
        description: 'Tempered glass screen protector',
        inStock: true,
        imageUrl: 'https://via.placeholder.com/200'
      }
    ],
    accessories: [
      {
        id: '20',
        name: 'Keyboard',
        price: 79.99,
        category: 'accessories',
        description: 'Mechanical keyboard with RGB lighting',
        inStock: true,
        imageUrl: 'https://via.placeholder.com/200'
      },
      {
        id: '21',
        name: 'Mouse Pad',
        price: 29.99,
        category: 'accessories',
        description: 'Large gaming mouse pad',
        inStock: true,
        imageUrl: 'https://via.placeholder.com/200'
      },
      {
        id: '22',
        name: 'Webcam',
        price: 89.99,
        category: 'accessories',
        description: '1080p HD webcam with microphone',
        inStock: false,
        imageUrl: 'https://via.placeholder.com/200'
      }
    ]
  };

  getRecommendations(category: string, userId?: string): Observable<Product[]> {
    const recommendations = this.recommendationsByCategory[category] || [];

    // Simulate personalization with userId
    if (userId) {
      console.log(`Fetching personalized recommendations for user ${userId} in category ${category}`);
    }

    // Simulate network delay
    return of(recommendations).pipe(delay(1000));
  }
}
