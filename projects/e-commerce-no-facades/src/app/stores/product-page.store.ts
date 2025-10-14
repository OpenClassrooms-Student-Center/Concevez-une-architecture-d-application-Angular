import { Injectable, signal, Signal } from '@angular/core';
import { Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductPageStore {
  private _isLoadingProduct = signal<boolean>(false);
  private _productError = signal<string | null>(null);
  private _product = signal<Product | null>(null);
  private _stockLevel = signal<number>(0);
  private _isLoadingStock = signal<boolean>(false);
  private _quantity = signal<number>(1);

  isLoadingProduct(): Signal<boolean> {
    return this._isLoadingProduct.asReadonly();
  }

  productError(): Signal<string | null> {
    return this._productError.asReadonly();
  }

  product(): Signal<Product | null> {
    return this._product.asReadonly();
  }

  stockLevel(): Signal<number> {
    return this._stockLevel.asReadonly();
  }

  isLoadingStock(): Signal<boolean> {
    return this._isLoadingStock.asReadonly();
  }

  quantity(): Signal<number> {
    return this._quantity.asReadonly();
  }

  setIsLoadingProduct(value: boolean): void {
    this._isLoadingProduct.set(value);
  }

  setProductError(error: string | null): void {
    this._productError.set(error);
  }

  setProduct(product: Product | null): void {
    this._product.set(product);
  }

  setStockLevel(stock: number): void {
    this._stockLevel.set(stock);
  }

  setIsLoadingStock(value: boolean): void {
    this._isLoadingStock.set(value);
  }

  updateQuantity(updateFn: (q: number) => number): void {
    this._quantity.update(updateFn);
  }
}
