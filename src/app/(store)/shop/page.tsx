"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { money } from "@/app/providers";
import { ProductGrid, Loader, type ProductType } from "@/components/shared";

interface Category {
  id: number;
  name: string;
  slug: string;
}

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<ProductType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suggestions, setSuggestions] = useState<
    Array<{ id: number; name: string; slug: string; price: number }>
  >([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "newest";
  const maxPrice = searchParams.get("maxPrice") || "";

  useEffect(() => {
    api.get("/categories").then((res) => {
      if (res.ok) setCategories(res.data.categories as Category[]);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        if (res.ok) setProducts(res.data.products as ProductType[]);
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/products/suggestions?q=${encodeURIComponent(q)}`)
        .then((res) => {
          if (res.ok)
            setSuggestions(
              res.data.products as Array<{
                id: number;
                name: string;
                slug: string;
                price: number;
              }>
            );
        });
    }, 220);
    return () => clearTimeout(timer);
  }, [q]);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/shop?${next.toString()}`);
  };

  return (
    <>
      <div className="shop-toolbar">
        <div className="search-box">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={q}
            placeholder="Search Peshawari chappals..."
            onChange={(e) => setFilter("q", e.target.value)}
          />
          {suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((item) => (
                <Link key={item.id} href={`/product/${item.slug}`}>
                  {item.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => setFilter("sort", e.target.value)}
        >
          <option value="newest">Latest Arrivals</option>
          <option value="popular">Most Popular</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      <div className="shop-layout">
        <aside className="filters">
          <h3>Filter Collection</h3>
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setFilter("category", e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <button
            className="text-button"
            onClick={() => router.push("/shop")}
          >
            Clear filters
          </button>
        </aside>

        <div>
          <p className="results-count">
            {products.length} refined designs found
          </p>
          {loading ? <Loader /> : <ProductGrid products={products} />}
        </div>
      </div>
    </>
  );
}

export default function ShopPage() {
  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">THE COLLECTION</p>
        <h1>Find Your Signature Pair</h1>
      </div>
      <Suspense fallback={<Loader />}>
        <ShopContent />
      </Suspense>
    </section>
  );
}
