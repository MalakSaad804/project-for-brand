"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { money, useCart, useToast } from "../providers";
import { ProductCard, Loader } from "@/components/shared";

interface Product {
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
  category: { id: number; name: string; slug: string } | null;
  [key: string]: unknown;
}

const categoryNames = [
  "Classic Peshawari",
  "Double Sole",
  "Premium Leather",
  "Brown Collection",
  "Black Collection",
  "Luxury Collection",
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products?limit=8&sort=newest")
      .then((res) => {
        if (res.ok) setProducts(res.data.products as Product[]);
      })
      .finally(() => setLoading(false));
  }, []);

  const featured = products.filter((p) => p.featured).slice(0, 4);
  const displayFeatured = featured.length > 0 ? featured : products.slice(0, 4);
  const arrivals = products.filter((p) => p.newArrival).slice(0, 4);
  const displayArrivals = arrivals.length > 0 ? arrivals : products.slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-copy container">
          <p className="eyebrow gold">HANDMADE IN PAKISTAN</p>
          <h1>
            Heritage Made
            <br />
            For Modern Steps.
          </h1>
          <p>
            Luxury leather footwear shaped by artisan hands, crafted for those
            who value lasting style.
          </p>
          <Link className="btn btn-gold" href="/shop">
            Explore Collection ›
          </Link>
        </div>
      </section>

      <section className="container section">
        <div className="section-title">
          <div>
            <p className="eyebrow">CURATED FOR YOU</p>
            <h2>Featured Footwear</h2>
          </div>
          <Link href="/shop">View all ›</Link>
        </div>
        {loading ? (
          <Loader />
        ) : displayFeatured.length > 0 ? (
          <div className="product-grid">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-inline">
            New premium designs are being added soon.
          </div>
        )}
      </section>

      <section className="container category-strip">
        {categoryNames.map((name, index) => (
          <Link
            key={name}
            href={`/shop?category=${name.toLowerCase().replaceAll(" ", "-")}`}
            className="category-card"
          >
            <img
              loading="lazy"
              src={
                index % 3 === 0
                  ? "/images/peshawari-chappal.jpg"
                  : index % 3 === 1
                  ? "/images/black-chappal.jpg"
                  : "/images/royal-brown.jpg"
              }
              alt={name}
            />
            <span>{name}</span>
          </Link>
        ))}
      </section>

      <section className="luxury-banner">
        <div className="container">
          <p className="eyebrow gold">LIMITED EDITION</p>
          <h2>
            Tradition in every stitch.
            <br />
            Luxury in every step.
          </h2>
          <Link className="btn btn-outline" href="/shop?sort=priceDesc">
            Shop Luxury Collection
          </Link>
        </div>
      </section>

      <section className="container section features">
        {(
          [
            [
              "Handcrafted",
              "Each pair is crafted with care by skilled artisans.",
            ],
            [
              "Premium Leather",
              "Only durable, rich and carefully selected leather.",
            ],
            [
              "Cash on Delivery",
              "Simple and trusted delivery all across Pakistan.",
            ],
            [
              "Customer Support",
              "Call or WhatsApp us at +92 317 9743123.",
            ],
          ] as [string, string][]
        ).map(([title, text]) => (
          <article key={title}>
            <span>✦</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <section className="container section">
        <div className="section-title">
          <div>
            <p className="eyebrow">NEW SEASON</p>
            <h2>New Arrivals</h2>
          </div>
        </div>
        {loading ? (
          <Loader />
        ) : displayArrivals.length > 0 ? (
          <div className="product-grid">
            {displayArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-inline">
            New premium designs are being added soon.
          </div>
        )}
      </section>

      <section className="testimonial-band">
        <div className="container testimonial">
          <svg
            width="24"
            height="24"
            fill="#FFD700"
            viewBox="0 0 24 24"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <blockquote>
            &quot;The leather quality, finishing and comfort are exceptional.
            Laloona has become my first choice for Peshawari chappals.&quot;
          </blockquote>
          <p>— Muhammad Usman, Lahore</p>
        </div>
      </section>

      <section className="newsletter container">
        <div>
          <p className="eyebrow">PRIVATE ACCESS</p>
          <h2>Join the Laloona circle.</h2>
          <p>Receive new arrivals, limited drops and special offers.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <input type="email" required placeholder="Your email address" />
          <button className="btn btn-dark">Subscribe</button>
        </form>
      </section>
    </>
  );
}
