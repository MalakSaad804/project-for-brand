"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";

interface Review {
  id: number;
  rating: number;
  comment: string;
  user: { name: string | null };
  product: { name: string | null; slug: string | null };
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    api.get("/reviews").then((res) => {
      if (res.ok) setReviews(res.data.reviews as Review[]);
    });
  }, []);

  return (
    <section className="container page section static-page">
      <div className="page-heading">
        <p className="eyebrow">LALOONA COLLECTION</p>
        <h1>What Our Customers Say</h1>
        <p>Every pair carries a story.</p>
      </div>
      <div className="testimonial-list">
        {reviews.map((item) => (
          <article key={item.id}>
            <span>{"★".repeat(item.rating)}</span>
            <h3>{item.user?.name}</h3>
            <p>{item.comment}</p>
            <small>{item.product?.name}</small>
          </article>
        ))}
        {reviews.length === 0 && (
          <div className="empty-inline">
            Customer reviews will appear here once products are reviewed.
          </div>
        )}
      </div>
    </section>
  );
}
