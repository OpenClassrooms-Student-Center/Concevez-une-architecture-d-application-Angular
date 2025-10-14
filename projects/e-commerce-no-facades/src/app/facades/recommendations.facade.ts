import { computed, effect, inject, Injectable, Signal } from '@angular/core';
import { Recommendations } from '../services/recommendations';
import { Product } from '../models/product.interface';
import { catchError, finalize, tap } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { Auth } from '../services/auth';
import { ProductPageStore } from '../stores/product-page.store';
import { RecommendationsStore } from '../stores/recommendations.store';

@Injectable({
  providedIn: 'root',
})
export class RecommendationsFacade {
  private recommendations = inject(Recommendations);
  private productPageStore = inject(ProductPageStore);
  private recommendationsStore = inject(RecommendationsStore);
  private auth = inject(Auth);

  private _selectedCategory = computed(() => this.productPageStore.product()()?.category)

  private _loadRecommendations = effect(() => {
    const selectedCategory = this._selectedCategory();
    if (selectedCategory) {
      this.loadRecommendations(selectedCategory);
    }
  });

  isLoadingRecommendations(): Signal<boolean> {
    return this.recommendationsStore.isLoadingRecommendations();
  }

  productRecommendations(): Signal<Product[]> {
    return this.recommendationsStore.recommendations();
  }

  loadRecommendations(category: string): void {
    this.recommendationsStore.setIsLoadingRecommendations(true);

    this.recommendations.getRecommendations(category, this.auth.currentUser().id).pipe(
      tap((recommendations) => this.recommendationsStore.setRecommendations(recommendations)),
      catchError((error) => {
        console.error('Error loading recommendations:', error);
        return EMPTY;
      }),
      finalize(() => this.recommendationsStore.setIsLoadingRecommendations(false))
    ).subscribe();
  }
}
