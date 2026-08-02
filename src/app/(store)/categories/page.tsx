"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";

interface Category {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get("/categories").then((res) => {
      if (res.ok) setCategories(res.data.categories as Category[]);
    });
  }, []);

  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">SHOP BY STYLE</p>
        <h1>Our Signature Collections</h1>
      </div>
      <div className="categories-grid">
        {categories.map((category) => (
          <Link
            href={`/shop?category=${category.slug}`}
            className="large-category-card"
            key={category.id}
          >
            <img
              src={
                category.imageUrl ||
                "/images/peshawari-chappal.jpg"
              }
              alt={category.name}
            />
            <div>
              <p className="eyebrow">LALOONA COLLECTION</p>
              <h2>{category.name}</h2>
              <span>Explore Collection →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
