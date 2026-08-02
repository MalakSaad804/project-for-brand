"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, getError } from "@/lib/client-api";
import { useAuth, useCart, useToast, money } from "@/app/providers";

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, reload } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    customerName: user?.name || "",
    phone: user?.phone || "",
    city: "",
    address: "",
    paymentMethod: "cod",
  });

  const subtotal = cart.items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const shipping = subtotal >= 8000 ? 0 : 300;

  if (!user) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }

  if (!cart.items.length) {
    if (typeof window !== "undefined") router.push("/cart");
    return null;
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await api.post("/orders", form);
    if (res.ok) {
      await reload();
      const order = res.data.order as { orderNumber: string };
      toast(`Order ${order.orderNumber} placed successfully.`);
      router.push("/profile");
    } else {
      toast(getError(res), "error");
    }
  };

  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">CASH ON DELIVERY</p>
        <h1>Complete Your Order</h1>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>Delivery Details</h2>
          <input
            required
            placeholder="Full Name"
            value={form.customerName}
            onChange={(e) =>
              setForm({ ...form, customerName: e.target.value })
            }
          />
          <input
            required
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            required
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <textarea
            required
            placeholder="Complete Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <label className="payment-method">
            <input type="radio" checked readOnly /> Cash on Delivery (COD)
          </label>
          <button className="btn btn-dark full">Place Order</button>
        </form>

        <aside className="order-summary">
          <h3>Your Order</h3>
          {cart.items.map((item) => (
            <p key={item.id}>
              <span>
                {item.product?.name} × {item.quantity}
              </span>
            </p>
          ))}
        </aside>
      </div>
    </section>
  );
}
