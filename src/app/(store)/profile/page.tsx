"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { useAuth, money } from "@/app/providers";

interface Order {
  id: number;
  orderNumber: string;
  orderStatus: string;
  total: number;
  items: Array<unknown>;
  createdAt: string;
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user) {
      api.get("/orders/my").then((res) => {
        if (res.ok) setOrders(res.data.orders as Order[]);
      });
    }
  }, [user]);

  if (!user) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }

  return (
    <section className="container page section">
      <div className="profile-hero">
        <div>
          <p className="eyebrow">LALOONA MEMBER</p>
          <h1>{user.name}</h1>
          <p>
            {user.phone} · {user.email || "No email added"}
          </p>
        </div>
        <button className="btn btn-outline-dark" onClick={logout}>
          Logout
        </button>
      </div>
      {user.role === "admin" && (
        <Link className="btn btn-gold" href="/admin">
          Open Admin Dashboard
        </Link>
      )}
      <h2 className="profile-title">My Orders</h2>
      <div className="orders-list">
        {orders.length ? (
          orders.map((order) => (
            <article key={order.id} className="order-card">
              <div>
                <b>{order.orderNumber}</b>
                <p>
                  {new Date(order.createdAt).toLocaleDateString("en-PK")}
                </p>
              </div>
              <div>{(order.items as Array<unknown>).length} item(s)</div>
              <div />
              <span className={`status ${order.orderStatus}`}>
                {order.orderStatus}
              </span>
            </article>
          ))
        ) : (
          <div className="empty-inline">
            Your first Laloona order will appear here.
          </div>
        )}
      </div>
    </section>
  );
}
