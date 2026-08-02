"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { useAuth } from "@/app/providers";
import { ProductGrid, type ProductType } from "@/components/shared";

export default function WishlistPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<ProductType[]>([]);

  useEffect(() => {
    if (!user) return;
    api.get("/wishlist").then((res) => {
      if (res.ok) {
        const wishlist = res.data.wishlist as { products: ProductType[] };
        setProducts(wishlist.products);
      }
    });
  }, [user]);

  if (!user) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }

  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">SAVED DESIGNS</p>
        <h1>Your Wishlist</h1>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
