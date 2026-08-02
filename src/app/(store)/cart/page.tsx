"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, useToast, money } from "@/app/providers";

export default function CartPage() {
  const { cart, update, remove } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [coupon, setCoupon] = useState("");

  const subtotal = cart.items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const discount =
    coupon.toUpperCase() === "LALOONA10" ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal >= 8000 ? 0 : 300;

  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1>Shopping Bag</h1>
      </div>

      {!cart.items.length ? (
        <div className="empty-state">
          <h2>Your bag is waiting.</h2>
          <Link className="btn btn-dark" href="/shop">
            Discover Footwear
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.id}>
                <img
                  src={item.product?.images?.[0]?.url}
                  alt={item.product?.name}
                />
                <div className="cart-item-info">
                  <h3>{item.product?.name}</h3>
                  <p>
                    Size {item.size} · {item.color}
                  </p>
                </div>
                <div className="quantity">
                  <button
                    onClick={() =>
                      update(item, Math.max(1, item.quantity - 1))
                    }
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => update(item, item.quantity + 1)}>
                    +
                  </button>
                </div>
                <button className="remove" onClick={() => remove(item)}>
                  🗑
                </button>
              </article>
            ))}
          </div>

          <aside className="order-summary">
            <h3>Order Summary</h3>
            <div className="coupon">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code"
              />
              <button
                onClick={() =>
                  toast(coupon ? "Coupon applied." : "Enter LALOONA10")
                }
              >
                Apply
              </button>
            </div>
            <button
              className="btn btn-dark full"
              onClick={() => router.push("/checkout")}
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
