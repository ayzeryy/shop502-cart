import type { CarItem } from "../models/CarItem";
import type { Product } from "../models/Product";

export type CartApplyResult =
  | { status: "updated" }
  | { status: "empty" }
  | { status: "not_found"; productId: string };

export class Cart {
  private items: CarItem[] = [];

  addProduct(product: Product, quantity: number = 1): void {
    const existing = this.items.find((item) => item.product.id === product.id);

    if (existing) {
      existing.quantity += quantity;
      return;
    }

    this.items.push({ product, quantity });
  }

  removeProduct(productId: Product["id"]): void {
    this.items = this.items.filter((item) => item.product.id !== productId);
  }

  updateQuantity(productId: Product["id"], quantity: number): void {
    const item = this.items.find((item) => item.product.id === productId);
    if (!item) {
      return;
    }
    item.quantity = quantity;
  }

  apply(productId: string, quantityDelta: number): CartApplyResult {
    const existing = this.items.find((item) => item.product.id === productId);

    if (!existing && quantityDelta < 0) {
      return { status: "not_found", productId };
    }

    if (!existing) {
      this.addProduct({ id: productId, name: productId, price: 0 }, quantityDelta);
      return { status: "updated" };
    }

    const nextQuantity = existing.quantity + quantityDelta;

    if (nextQuantity <= 0) {
      this.removeProduct(productId);
      return this.isEmpty() ? { status: "empty" } : { status: "updated" };
    }

    this.updateQuantity(productId, nextQuantity);
    return { status: "updated" };
  }

  clear(): void {
    this.items = [];
  }

  getItems(): CarItem[] {
    return this.items;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  getTotal(): number {
    return this.items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0,
    );
  }
}
