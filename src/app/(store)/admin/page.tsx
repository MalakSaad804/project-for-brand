"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getError } from "@/lib/client-api";
import { useAuth, useToast, money } from "@/app/providers";
import { Loader } from "@/components/shared";

interface Stats {
  products: number;
  customers: number;
  orders: number;
  revenue: number;
  sales: Array<{ _id: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    total: number;
    user: { name: string | null };
  }>;
}

interface Category {
  id: number;
  name: string;
}

interface AdminOrder {
  id: number;
  orderNumber: string;
  orderStatus: string;
  total: number;
  user: { name: string | null; phone: string | null };
  shippingAddress: { phone?: string };
}

export default function AdminPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    material: "Premium Leather",
    sizes: '["7","8","9","10"]',
    colors: '[{"name":"Brown","hex":"#5A3E2B"}]',
    imageUrls: "",
  });

  const load = async () => {
    const [dashboard, categoryData, orderData] = await Promise.all([
      api.get("/admin/dashboard"),
      api.get("/categories"),
      api.get("/admin/orders"),
    ]);
    if (dashboard.ok) setStats(dashboard.data.stats as Stats);
    if (categoryData.ok)
      setCategories(categoryData.data.categories as Category[]);
    if (orderData.ok) setOrders(orderData.data.orders as AdminOrder[]);
  };

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user]);

  if (!user) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }
  if (user.role !== "admin") {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }
  if (!stats) return <Loader />;

  const createProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await api.post("/products", {
      ...product,
      sizes: JSON.parse(product.sizes || "[]"),
      colors: JSON.parse(product.colors || "[]"),
      images: product.imageUrls
        ? product.imageUrls.split(",").map((url: string) => ({
            url: url.trim(),
            alt: product.name,
          }))
        : [],
    });
    if (res.ok) {
      toast("Product published.");
      setProduct({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        material: "Premium Leather",
        sizes: '["7","8","9","10"]',
        colors: '[{"name":"Brown","hex":"#5A3E2B"}]',
        imageUrls: "",
      });
      load();
    } else {
      toast(getError(res), "error");
    }
  };

  const changeOrder = async (id: number, orderStatus: string) => {
    const res = await api.patch(`/admin/orders/${id}`, { orderStatus });
    if (res.ok) {
      toast("Order status updated.");
      load();
    }
  };

  return (
    <section className="container page section admin">
      <div className="page-heading">
        <p className="eyebrow">ADMINISTRATION</p>
        <h1>Laloona Dashboard</h1>
      </div>

      <div className="stat-grid">
        {(
          [
            ["Orders", String(stats.orders)],
            ["Customers", String(stats.customers)],
            ["Products", String(stats.products)],
          ] as [string, string][]
        ).map(([label, value]) => (
          <article key={label}>
            <p>{label}</p>
            <h2>{value}</h2>
          </article>
        ))}
      </div>

      <div className="admin-grid">
        <form className="admin-form" onSubmit={createProduct}>
          <h2>Add New Product</h2>
          <input
            required
            placeholder="Product Name"
            value={product.name}
            onChange={(e) =>
              setProduct({ ...product, name: e.target.value })
            }
          />
          <textarea
            required
            placeholder="Description"
            value={product.description}
            onChange={(e) =>
              setProduct({ ...product, description: e.target.value })
            }
          />
          <div className="two-col">
            <input
              required
              type="number"
              placeholder="Stock"
              value={product.stock}
              onChange={(e) =>
                setProduct({ ...product, stock: e.target.value })
              }
            />
          </div>
          <select
            required
            value={product.category}
            onChange={(e) =>
              setProduct({ ...product, category: e.target.value })
            }
          >
            <option value="">Select category</option>
            {categories.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Material"
            value={product.material}
            onChange={(e) =>
              setProduct({ ...product, material: e.target.value })
            }
          />
          <input
            placeholder="Image URLs separated by commas"
            value={product.imageUrls}
            onChange={(e) =>
              setProduct({ ...product, imageUrls: e.target.value })
            }
          />
          <button className="btn btn-dark">Publish Product</button>
        </form>

        <div className="sales-card">
          <h2>Recent Orders</h2>
          <div className="bar-chart">
            {stats.sales.slice(-12).map((sale) => (
              <div key={sale._id}>
                <span
                  style={{
                    height: `${Math.max(
                      10,
                      Math.min(100, sale.orders * 10)
                    )}%`,
                  }}
                />
                <small>{sale._id.slice(-2)}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h2 className="profile-title">Manage Orders</h2>
      <div className="admin-orders">
        {orders.map((order) => (
          <article key={order.id}>
            <div>
              <b>{order.orderNumber}</b>
              <p>
                {order.user?.name} · {order.user?.phone}
              </p>
            </div>
            <div />
            <select
              value={order.orderStatus}
              onChange={(e) => changeOrder(order.id, e.target.value)}
            >
              {[
                "pending",
                "confirmed",
                "processing",
                "shipped",
                "delivered",
                "cancelled",
              ].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </article>
        ))}
      </div>
    </section>
  );
}
