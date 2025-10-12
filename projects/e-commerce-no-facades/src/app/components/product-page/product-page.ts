import { Component, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { tap, catchError, finalize } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { ProductApi } from '../../services/product-api';
import { Cart } from '../../services/cart';
import { Wishlist } from '../../services/wishlist';
import { Recommendations } from '../../services/recommendations';
import { Analytics } from '../../services/analytics';
import { Product } from '../../models/product.interface';
import { User } from '../../models/user.interface';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-page.html',
  styleUrl: './product-page.scss'
})
export class ProductPage {
  private readonly productApi = inject(ProductApi);
  private readonly cart = inject(Cart);
  private readonly wishlist = inject(Wishlist);
  private readonly recommendation = inject(Recommendations);
  private readonly analytics = inject(Analytics);
  private readonly route = inject(ActivatedRoute);

  protected readonly product = signal<Product | null>(null);
  protected readonly recommendations = signal<Product[]>([]);
  protected readonly stockLevel = signal<number>(0);
  protected readonly isInWishlist = signal<boolean>(false);
  protected readonly quantity = signal<number>(1);

  protected readonly isLoadingProduct = signal<boolean>(false);
  protected readonly isLoadingRecommendations = signal<boolean>(false);
  protected readonly isLoadingStock = signal<boolean>(false);
  protected readonly isAddingToCart = signal<boolean>(false);
  protected readonly isAddingToWishlist = signal<boolean>(false);
  protected readonly productError = signal<string | null>(null);
  protected readonly wishlistError = signal<string | null>(null);
  protected readonly wishlistSuccess = signal<string | null>(null);

  private readonly currentUser: User = {
    id: 'user123',
    email: 'user@example.com',
    isLoyaltyMember: true
  };

  protected readonly finalPrice = computed(() => {
    const prod = this.product();
    if (!prod) return 0;

    let price = prod.price;
    const qty = this.quantity();

    if (this.currentUser.isLoyaltyMember) {
      price = price * 0.9;
    }

    if (qty >= 5) {
      price = price * 0.95;
    }

    const finalPrice = price * qty;

    if (prod.id) {
      this.analytics.trackPriceCalculation(prod.id, finalPrice);
    }

    return finalPrice;
  });

  protected readonly discountApplied = computed(() => {
    const prod = this.product();
    if (!prod) return '';

    const discounts: string[] = [];
    if (this.currentUser.isLoyaltyMember) {
      discounts.push('Loyalty Member (10% off)');
    }
    if (this.quantity() >= 5) {
      discounts.push('Bulk Order (5% off)');
    }

    return discounts.length > 0 ? discounts.join(', ') : 'No discounts applied';
  });

  constructor() {
    const productId = this.route.snapshot.paramMap.get('id') || '1';
    this.loadProduct(productId);
  }

  private loadProduct(productId: string): void {
    this.isLoadingProduct.set(true);
    this.productError.set(null);

    this.productApi.getProduct(productId).pipe(
      tap((product) => {
        this.product.set(product);
        this.analytics.trackProductView(product.id);
        this.loadStockLevel(product.id);
        this.checkWishlistStatus(product.id);
        this.loadRecommendations(product.category);
      }),
      catchError((error) => {
        this.productError.set(error.message || 'Failed to load product');
        console.error('Error loading product:', error);
        return EMPTY;
      }),
      finalize(() => this.isLoadingProduct.set(false))
    ).subscribe();
  }

  private loadStockLevel(productId: string): void {
    this.isLoadingStock.set(true);

    this.productApi.checkStock(productId).pipe(
      tap((stock) => this.stockLevel.set(stock)),
      catchError((error) => {
        console.error('Error loading stock:', error);
        return EMPTY;
      }),
      finalize(() => this.isLoadingStock.set(false))
    ).subscribe();
  }

  private checkWishlistStatus(productId: string): void {
    this.wishlist.isInWishlist(productId).pipe(
      tap((inWishlist) => this.isInWishlist.set(inWishlist)),
      catchError((error) => {
        console.error('Error checking wishlist status:', error);
        return EMPTY;
      })
    ).subscribe();
  }

  private loadRecommendations(category: string): void {
    this.isLoadingRecommendations.set(true);

    this.recommendation.getRecommendations(category, this.currentUser.id).pipe(
      tap((recommendations) => this.recommendations.set(recommendations)),
      catchError((error) => {
        console.error('Error loading recommendations:', error);
        return EMPTY;
      }),
      finalize(() => this.isLoadingRecommendations.set(false))
    ).subscribe();
  }

  protected addToCart(): void {
    const prod = this.product();
    if (!prod) return;

    this.isAddingToCart.set(true);

    this.cart.addToCart(prod, this.quantity()).pipe(
      tap(() => {
        alert(`Added ${this.quantity()} ${prod.name} to cart!`);
      }),
      catchError((error) => {
        alert(`Error: ${error.message}`);
        return EMPTY;
      }),
      finalize(() => this.isAddingToCart.set(false))
    ).subscribe();
  }

  protected toggleWishlist(): void {
    const prod = this.product();
    if (!prod) return;

    this.isAddingToWishlist.set(true);
    this.wishlistError.set(null);
    this.wishlistSuccess.set(null);

    const isCurrentlyInWishlist = this.isInWishlist();

    const operation = isCurrentlyInWishlist
      ? this.wishlist.removeFromWishlist(prod.id)
      : this.wishlist.addToWishlist(prod.id);

    operation.pipe(
      tap(() => {
        this.isInWishlist.set(!isCurrentlyInWishlist);

        if (!isCurrentlyInWishlist) {
          this.wishlistSuccess.set('Added to wishlist!');
          this.analytics.trackAddToWishlist(prod.id);
        } else {
          this.wishlistSuccess.set('Removed from wishlist');
        }

        setTimeout(() => this.wishlistSuccess.set(null), 3000);
      }),
      catchError((error) => {
        this.wishlistError.set(error.message || 'Failed to update wishlist');
        setTimeout(() => this.wishlistError.set(null), 5000);
        return EMPTY;
      }),
      finalize(() => this.isAddingToWishlist.set(false))
    ).subscribe();
  }

  protected increaseQuantity(): void {
    this.quantity.update(q => q + 1);
  }

  protected decreaseQuantity(): void {
    this.quantity.update(q => Math.max(1, q - 1));
  }
}
