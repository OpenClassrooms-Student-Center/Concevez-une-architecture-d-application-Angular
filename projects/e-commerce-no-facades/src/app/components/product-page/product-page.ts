import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { SelectedProductFacade } from '../../facades/selected-product.facade';
import { CartFacade } from '../../facades/cart.facade';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-page.html',
  styleUrl: './product-page.scss'
})
export class ProductPage {
  private readonly route = inject(ActivatedRoute);
  private readonly productFacade = inject(SelectedProductFacade);
  private readonly cartFacade = inject(CartFacade);

  protected readonly product = this.productFacade.selectedProduct(this.route.snapshot.paramMap.get('id') || '1');
  protected readonly recommendations = this.productFacade.productRecommendations();
  protected readonly stockLevel = this.productFacade.stockLevel();
  protected readonly isInWishlist = this.productFacade.isInWishlist();
  protected readonly quantity = this.productFacade.quantity();

  protected readonly isLoadingProduct = this.productFacade.isLoadingProduct();
  protected readonly isLoadingRecommendations = this.productFacade.isLoadingRecommendations();
  protected readonly isLoadingStock = this.productFacade.isLoadingStock();
  protected readonly isAddingToCart = this.cartFacade.isAddingToCart();
  protected readonly isAddingToWishlist = this.productFacade.isAddingToWishlist();
  protected readonly productError = this.productFacade.productError();
  protected readonly wishlistError = this.productFacade.wishlistError();
  protected readonly wishlistSuccess = this.productFacade.wishlistSuccess();
  protected readonly finalPrice = this.productFacade.finalPrice();
  protected readonly discountApplied = this.productFacade.discountApplied();

  protected addToCart(): void {
    const product = this.product();
    if (!product) {
      return;
    }
    this.cartFacade.addToCart(product, this.quantity());
  }

  protected toggleWishlist(): void {
    this.productFacade.toggleWishlist();
  }

  protected increaseQuantity(): void {
    this.productFacade.increaseQuantity();
  }

  protected decreaseQuantity(): void {
    this.productFacade.decreaseQuantity();
  }
}
