"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getError } from "@/lib/client-api";
import { useCart, useToast, money } from "@/app/providers";
import { Loader, type ProductType } from "@/components/shared";

interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  user: { name: string | null; avatar: string | null };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { add } = useCart();
  const { toast } = useToast();
  const [product, setProduct] = useState<ProductType | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: "" });

  const loadProduct = () => {
    api.get(`/products/${slug}`).then((res) => {
      if (res.ok) {
        const p = res.data.product as ProductType;
        setProduct(p);
        setReviews(res.data.reviews as Review[]);
        setSize((p.sizes as string[])?.[0] || "");
        setColor(
          (p.colors as Array<{ name: string; hex: string }>)?.[0]?.name || ""
        );
      }
    });
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  if (!product) return <Loader />;

  const images = product.images || [];
  const sizes = (product.sizes || []) as string[];
  const colors = (product.colors || []) as Array<{ name: string; hex: string }>;

  const buyNow = async () => {
    await add(product as Parameters<typeof add>[0], { size, color, quantity });
    toast("Added to cart.");
    router.push("/checkout");
  };

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await api.post(`/products/${product.id}/reviews`, review);
    if (res.ok) {
      toast("Thank you for your review.");
      setReview({ rating: 5, comment: "" });
      loadProduct();
    } else {
      toast(getError(res), "error");
    }
  };

  return (
    <section className="container page section">
      <div className="breadcrumbs">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /{" "}
        {product.name}
      </div>

      <div className="product-detail">
        <div className="gallery">
          <div className="main-image">
            <img
              src={images[activeImage]?.url}
              alt={product.name}
            />
          </div>
          <div className="thumbnail-row">
            {images.map((item, index) => (
              <button
                key={item.url}
                className={activeImage === index ? "selected" : ""}
                onClick={() => setActiveImage(index)}
              >
                <img src={item.url} alt={item.alt || product.name} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-copy">
          <p className="eyebrow">{product.category?.name}</p>
          <h1>{product.name}</h1>
          <div className="rating">
            <svg
              width="17"
              height="17"
              fill="#FFD700"
              stroke="#FFD700"
              viewBox="0 0 24 24"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>{" "}
            {product.rating || 5}{" "}
            <span>({product.reviewCount} reviews)</span>
          </div>
          <p className="description" style={{ marginTop: 15 }}>{product.description as string}</p>

          <div className="choice-group">
            <label>Choose Size</label>
            <div className="choices">
              {sizes.map((item) => (
                <button
                  className={size === item ? "selected" : ""}
                  onClick={() => setSize(item)}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="choice-group">
            <label>
              Color: <b>{color}</b>
            </label>
            <div className="choices">
              {colors.map((item) => (
                <button
                  className={
                    color === item.name ? "selected color" : "color"
                  }
                  onClick={() => setColor(item.name)}
                  key={item.name}
                  style={{ background: item.hex }}
                  title={item.name}
                />
              ))}
            </div>
          </div>

          <div className="purchase-row">
            <div className="quantity">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
              >
                +
              </button>
            </div>
            <button
              className="btn btn-dark grow"
              onClick={() => {
                add(product as Parameters<typeof add>[0], {
                  size,
                  color,
                  quantity,
                });
                toast("Added to cart.");
              }}
            >
              🛍 Add to Cart
            </button>
          </div>
          <button className="btn btn-gold full" onClick={buyNow}>
            Buy Now — Cash on Delivery
          </button>

          <div className="product-meta">
            <p>
              <b>Material:</b>{" "}
              {(product.material as string) || "Premium Leather"}
            </p>
            <p>
              <b>Availability:</b>{" "}
              {product.stock > 0
                ? `${product.stock} pairs available`
                : "Out of stock"}
            </p>
            <p>
              <b>Share:</b> WhatsApp, Facebook, Instagram
            </p>
          </div>
        </div>
      </div>

      <section className="review-section">
        <h2>Customer Reviews</h2>
        <div className="review-grid">
          <div>
            {reviews.map((item) => (
              <article className="review-card" key={item.id}>
                <div>
                  <b>{item.user?.name}</b>
                  <span>{"★".repeat(item.rating)}</span>
                </div>
                <p>{item.comment}</p>
              </article>
            ))}
            {reviews.length === 0 && (
              <div className="empty-inline">
                Be the first to review this product.
              </div>
            )}
          </div>
          <form className="review-form" onSubmit={submitReview}>
            <h3>Share your experience</h3>
            <select
              value={review.rating}
              onChange={(e) =>
                setReview({ ...review, rating: Number(e.target.value) })
              }
            >
              {[5, 4, 3, 2, 1].map((v) => (
                <option key={v} value={v}>
                  {v} Stars
                </option>
              ))}
            </select>
            <textarea
              required
              value={review.comment}
              onChange={(e) =>
                setReview({ ...review, comment: e.target.value })
              }
              placeholder="Tell us about the craftsmanship and comfort..."
            />
            <button className="btn btn-dark">Submit Review</button>
          </form>
        </div>
      </section>
    </section>
  );
}
