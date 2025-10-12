import { inject, Injectable, Signal, signal } from '@angular/core';
import { Recommendations } from '../services/recommendations';
import { Product } from '../models/product.interface';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Auth } from '../services/auth';

@Injectable({
  providedIn: 'root',
})
export class RecommendationsFacade {
  private recommendations = inject(Recommendations);
  private auth = inject(Auth);

  private _isLoadingRecommendations = signal<boolean>(false);
  private _recommendations = signal<Product[]>([]);

  isLoadingRecommendations(): Signal<boolean> {
    return this._isLoadingRecommendations.asReadonly();
  }

  productRecommendations(): Signal<Product[]> {
    return this._recommendations.asReadonly();
  }

  loadRecommendations(category: string): void {
    this._isLoadingRecommendations.set(true);

    this.recommendations.getRecommendations(category, this.auth.currentUser().id).pipe(
      tap((recommendations) => this._recommendations.set(recommendations)),
      catchError((error) => {
        console.error('Error loading recommendations:', error);
        return EMPTY;
      }),
      finalize(() => this._isLoadingRecommendations.set(false))
    ).subscribe();
  }
}
