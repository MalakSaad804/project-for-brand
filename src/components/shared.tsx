"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";
import { useAuth, useCart, useToast, money } from "@/app/providers";

export interface ProductType {
  id: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number | null;
  discountPercentage: number | null;
  rating: string | null;
  reviewCount: number | null;
  images: Array<{ url: string; alt?: string }>;
  featured: boolean | null;
  newArrival: boolean | null;
  bestSeller: boolean | null;
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  stock: number;
  category: { id?: number; name: string; slug?: string | null } | null;
  [key: string]: unknown;
}

export function Loader() {
  return (
    <div className="loader">
      <span />
    </div>
  );
}

export function ProductCard({ product }: { product: ProductType }) {
  const { add } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [liked, setLiked] = useState(false);

  const image =
    product.images?.[0]?.url ||
    "/images/peshawari-chappal.jpg";

  const toggleWishlist = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!user) return router.push("/login");

    await api.post("/wishlist/toggle", { productId: product.id });
    setLiked((v) => !v);
    toast(liked ? "Removed from wishlist." : "Saved to wishlist.");
  };

  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="product-image-wrap">
        <button
          className={`wish-button ${liked ? "active" : ""}`}
          onClick={toggleWishlist}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
        <img src={image} alt={product.name} loading="lazy" />
      </Link>

      <div className="product-info">
        <p className="eyebrow">
          {product.category?.name || "Laloona Collection"}
        </p>
        <Link href={`/product/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="rating">
          <svg
            width="15"
            height="15"
            fill="#FFD700"
            stroke="#FFD700"
            viewBox="0 0 24 24"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <span>{product.rating || "5.0"}</span>
          <small>({product.reviewCount || 0})</small>
        </div>

        <div className="product-bottom">
          <div />
          <button
            className="mini-add"
            onClick={() => {
              add(product as Parameters<typeof add>[0]);
              toast("Added to cart.");
            }}
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductType[] }) {
  if (!products?.length)
    return (
      <div className="empty-inline">
        New premium designs are being added soon.
      </div>
    );
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export { money };
