import { Injectable, signal, Signal } from '@angular/core';
import { Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class RecommendationsStore {
  private _isLoadingRecommendations = signal<boolean>(false);
  private _recommendations = signal<Product[]>([]);

  isLoadingRecommendations(): Signal<boolean> {
    return this._isLoadingRecommendations.asReadonly();
  }

  recommendations(): Signal<Product[]> {
    return this._recommendations.asReadonly();
  }

  setIsLoadingRecommendations(value: boolean): void {
    this._isLoadingRecommendations.set(value);
  }

  setRecommendations(recommendations: Product[]): void {
    this._recommendations.set(recommendations);
  }
}
