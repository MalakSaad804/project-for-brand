import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  boolean,
  numeric,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/* ───────────────── USERS ───────────────── */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }),
  password: text("password").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("customer"),
  avatar: text("avatar"),
  addresses: jsonb("addresses").default([]),
  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpire: timestamp("reset_password_expire"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ───────────────── CATEGORIES ───────────────── */
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  imageAlt: varchar("image_alt", { length: 255 }),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ───────────────── PRODUCTS ───────────────── */
export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    description: text("description").notNull(),
    price: integer("price").notNull().default(0),
    oldPrice: integer("old_price").default(0),
    discountPercentage: integer("discount_percentage").default(0),
    rating: numeric("rating", { precision: 2, scale: 1 }).default("0"),
    reviewCount: integer("review_count").default(0),
    stock: integer("stock").notNull().default(0),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id),
    sizes: jsonb("sizes").default([]),
    colors: jsonb("colors").default([]),
    material: varchar("material", { length: 255 }),
    images: jsonb("images").default([]),
    featured: boolean("featured").default(false),
    bestSeller: boolean("best_seller").default(false),
    newArrival: boolean("new_arrival").default(true),
    tags: jsonb("tags").default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("products_category_idx").on(table.categoryId)]
);

/* ───────────────── REVIEWS ───────────────── */
export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("reviews_user_product_idx").on(table.userId, table.productId),
  ]
);

/* ───────────────── CART ───────────────── */
export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    size: varchar("size", { length: 20 }),
    color: varchar("color", { length: 50 }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("cart_user_idx").on(table.userId)]
);

/* ───────────────── WISHLIST ───────────────── */
export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("wishlist_user_product_idx").on(table.userId, table.productId),
    index("wishlist_user_idx").on(table.userId),
  ]
);

/* ───────────────── ORDERS ───────────────── */
export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: varchar("order_number", { length: 30 }).notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    items: jsonb("items").notNull().default([]),
    shippingAddress: jsonb("shipping_address").notNull(),
    paymentMethod: varchar("payment_method", { length: 20 })
      .notNull()
      .default("cod"),
    paymentStatus: varchar("payment_status", { length: 20 })
      .notNull()
      .default("pending"),
    orderStatus: varchar("order_status", { length: 20 })
      .notNull()
      .default("pending"),
    subtotal: integer("subtotal").default(0),
    discount: integer("discount").default(0),
    shippingCharges: integer("shipping_charges").default(0),
    total: integer("total").default(0),
    couponCode: varchar("coupon_code", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("orders_user_idx").on(table.userId)]
);
