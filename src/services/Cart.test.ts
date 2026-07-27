import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Cart } from "./Cart";

describe("Cart", () => {
  it("alta: agrega un producto nuevo", () => {
    const cart = new Cart();

    const result = cart.apply("12345", 5);

    assert.deepEqual(result, { status: "updated" });
    assert.deepEqual(cart.getItems(), [
      { product: { id: "12345", name: "12345", price: 0 }, quantity: 5 },
    ]);
  });

  it("cambio: incrementa la cantidad de un producto existente", () => {
    const cart = new Cart();
    cart.apply("456", 10);

    assert.deepEqual(cart.apply("456", 19), { status: "updated" });
    assert.equal(cart.getItems()[0]?.quantity, 29);
  });

  it("baja: elimina el producto al llegar a cero", () => {
    const cart = new Cart();
    cart.apply("12345", 5);

    assert.deepEqual(cart.apply("12345", -5), { status: "empty" });
    assert.equal(cart.isEmpty(), true);
  });

  it("baja: not_found si el producto no está en el carrito", () => {
    const cart = new Cart();

    assert.deepEqual(cart.apply("12345", -5), {
      status: "not_found",
      productId: "12345",
    });
  });
});
