import { Injectable } from '@angular/core';

interface AnalyticsEvent {
  eventType: string;
  timestamp: Date;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private events: AnalyticsEvent[] = [];

  trackProductView(productId: string): void {
    const event: AnalyticsEvent = {
      eventType: 'product_view',
      timestamp: new Date(),
      data: { productId }
    };

    this.events.push(event);
    console.log('[Analytics] Product View:', event);

    // Simulate sending to analytics server
    this.sendToAnalyticsServer(event);
  }

  trackAddToWishlist(productId: string): void {
    const event: AnalyticsEvent = {
      eventType: 'add_to_wishlist',
      timestamp: new Date(),
      data: { productId }
    };

    this.events.push(event);
    console.log('[Analytics] Add to Wishlist:', event);

    this.sendToAnalyticsServer(event);
  }

  trackPriceCalculation(productId: string, finalPrice: number): void {
    const event: AnalyticsEvent = {
      eventType: 'price_calculation',
      timestamp: new Date(),
      data: { productId, finalPrice }
    };

    this.events.push(event);
    console.log('[Analytics] Price Calculation:', event);

    this.sendToAnalyticsServer(event);
  }

  private sendToAnalyticsServer(event: AnalyticsEvent): void {
    // Simulate network call to analytics server
    setTimeout(() => {
      console.log('[Analytics] Event sent to server:', event.eventType);
    }, 100);
  }

  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  clearEvents(): void {
    this.events = [];
  }
}
