import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ProductApi } from '../../services/product-api.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { RecommendationService } from '../../services/recommendation.service';
import { AnalyticsService } from '../../services/analytics.service';
import { Product } from '../../models/product.interface';
import { User } from '../../models/user.interface';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-page.component.html',
  styleUrl: './product-page.component.scss'
})
export class ProductPageComponent implements OnInit {
  // Inject all 5 services directly
  private readonly productApi = inject(ProductApi);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly recommendationService = inject(RecommendationService);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly route = inject(ActivatedRoute);

  // State signals
  protected readonly product = signal<Product | null>(null);
  protected readonly recommendations = signal<Product[]>([]);
  protected readonly stockLevel = signal<number>(0);
  protected readonly isInWishlist = signal<boolean>(false);
  protected readonly quantity = signal<number>(1);

  // Loading and error states
  protected readonly isLoadingProduct = signal<boolean>(false);
  protected readonly isLoadingRecommendations = signal<boolean>(false);
  protected readonly isLoadingStock = signal<boolean>(false);
  protected readonly isAddingToCart = signal<boolean>(false);
  protected readonly isAddingToWishlist = signal<boolean>(false);
  protected readonly productError = signal<string | null>(null);
  protected readonly wishlistError = signal<string | null>(null);
  protected readonly wishlistSuccess = signal<string | null>(null);

  // Mock current user (in real app would come from auth service)
  private readonly currentUser: User = {
    id: 'user123',
    email: 'user@example.com',
    isLoyaltyMember: true
  };

  // Computed price with discounts
  protected readonly finalPrice = computed(() => {
    const prod = this.product();
    if (!prod) return 0;

    let price = prod.price;
    const qty = this.quantity();

    // Apply loyalty member discount (10% off)
    if (this.currentUser.isLoyaltyMember) {
      price = price * 0.9;
    }

    // Apply bulk order discount (5% off for 5+ items)
    if (qty >= 5) {
      price = price * 0.95;
    }

    const finalPrice = price * qty;

    // Track price calculation in analytics
    if (prod.id) {
      this.analyticsService.trackPriceCalculation(prod.id, finalPrice);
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

  ngOnInit(): void {
    // Get product ID from route
    const productId = this.route.snapshot.paramMap.get('id') || '1';
    this.loadProduct(productId);
  }

  private loadProduct(productId: string): void {
    this.isLoadingProduct.set(true);
    this.productError.set(null);

    // Load product details
    this.productApi.getProduct(productId).subscribe({
      next: (product) => {
        this.product.set(product);
        this.isLoadingProduct.set(false);

        // Track product view
        this.analyticsService.trackProductView(product.id);

        // Load related data
        this.loadStockLevel(product.id);
        this.checkWishlistStatus(product.id);
        this.loadRecommendations(product.category);
      },
      error: (error) => {
        this.productError.set(error.message || 'Failed to load product');
        this.isLoadingProduct.set(false);
        console.error('Error loading product:', error);
      }
    });
  }

  private loadStockLevel(productId: string): void {
    this.isLoadingStock.set(true);

    this.productApi.checkStock(productId).subscribe({
      next: (stock) => {
        this.stockLevel.set(stock);
        this.isLoadingStock.set(false);
      },
      error: (error) => {
        console.error('Error loading stock:', error);
        this.isLoadingStock.set(false);
      }
    });
  }

  private checkWishlistStatus(productId: string): void {
    this.wishlistService.isInWishlist(productId).subscribe({
      next: (inWishlist) => {
        this.isInWishlist.set(inWishlist);
      },
      error: (error) => {
        console.error('Error checking wishlist status:', error);
      }
    });
  }

  private loadRecommendations(category: string): void {
    this.isLoadingRecommendations.set(true);

    this.recommendationService.getRecommendations(category, this.currentUser.id).subscribe({
      next: (recommendations) => {
        this.recommendations.set(recommendations);
        this.isLoadingRecommendations.set(false);
      },
      error: (error) => {
        console.error('Error loading recommendations:', error);
        this.isLoadingRecommendations.set(false);
      }
    });
  }

  protected addToCart(): void {
    const prod = this.product();
    if (!prod) return;

    this.isAddingToCart.set(true);

    this.cartService.addToCart(prod, this.quantity()).subscribe({
      next: () => {
        this.isAddingToCart.set(false);
        alert(`Added ${this.quantity()} ${prod.name} to cart!`);
      },
      error: (error) => {
        this.isAddingToCart.set(false);
        alert(`Error: ${error.message}`);
      }
    });
  }

  protected toggleWishlist(): void {
    const prod = this.product();
    if (!prod) return;

    this.isAddingToWishlist.set(true);
    this.wishlistError.set(null);
    this.wishlistSuccess.set(null);

    const isCurrentlyInWishlist = this.isInWishlist();

    const operation = isCurrentlyInWishlist
      ? this.wishlistService.removeFromWishlist(prod.id)
      : this.wishlistService.addToWishlist(prod.id);

    operation.subscribe({
      next: () => {
        this.isAddingToWishlist.set(false);
        this.isInWishlist.set(!isCurrentlyInWishlist);

        if (!isCurrentlyInWishlist) {
          this.wishlistSuccess.set('Added to wishlist!');
          this.analyticsService.trackAddToWishlist(prod.id);
        } else {
          this.wishlistSuccess.set('Removed from wishlist');
        }

        // Clear success message after 3 seconds
        setTimeout(() => this.wishlistSuccess.set(null), 3000);
      },
      error: (error) => {
        this.isAddingToWishlist.set(false);
        this.wishlistError.set(error.message || 'Failed to update wishlist');

        // Clear error message after 5 seconds
        setTimeout(() => this.wishlistError.set(null), 5000);
      }
    });
  }

  protected increaseQuantity(): void {
    this.quantity.update(q => q + 1);
  }

  protected decreaseQuantity(): void {
    this.quantity.update(q => Math.max(1, q - 1));
  }
}
