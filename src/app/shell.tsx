"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, useCart } from "./providers";

/* ── Simple icon SVGs ── */
const icons = {
  heart: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  shoppingBag: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  user: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  sun: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  ),
  moon: (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ),
  menu: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  x: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

const links: [string, string][] = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Categories", "/categories"],
  ["About", "/about"],
  ["Gallery", "/gallery"],
  ["Reviews", "/reviews"],
  ["Contact", "/contact"],
];

export function Shell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("laloona_theme");
    if (saved === "dark") setDark(true);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.setItem("laloona_theme", dark ? "dark" : "light");
  }, [dark]);

  // Close mobile menu on navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="navbar">
        <Link className="brand" href="/">
          <span>LALOONA</span>
          <small>COLLECTION BY ADIL SHAH</small>
        </Link>

        <nav className="desktop-nav">
          {links.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              className={pathname === url ? "active" : ""}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            aria-label="Toggle dark mode"
            onClick={() => setDark(!dark)}
          >
            {dark ? icons.sun : icons.moon}
          </button>
          <Link href="/wishlist" aria-label="Wishlist">
            {icons.heart}
          </Link>
          <Link href="/cart" className="cart-link" aria-label="Cart">
            {icons.shoppingBag}
            <b>{count}</b>
          </Link>
          {user ? (
            <button
              className="profile-button"
              onClick={logout}
              title="Logout"
            >
              {icons.user}
              <span>{user.name.split(" ")[0]}</span>
            </button>
          ) : (
            <Link className="profile-button" href="/login">
              {icons.user}
              <span>Login</span>
            </Link>
          )}
          <button className="mobile-toggle" onClick={() => setOpen(true)}>
            {icons.menu}
          </button>
        </div>
      </header>

      {open && (
        <aside className="mobile-menu">
          <button className="close-menu" onClick={() => setOpen(false)}>
            {icons.x}
          </button>
          {links.map(([label, url]) => (
            <Link key={url} href={url}>
              {label}
            </Link>
          ))}
          {user?.role === "admin" && <Link href="/admin">Admin Dashboard</Link>}
        </aside>
      )}

      <main>{children}</main>

      <a
        href="https://wa.me/923179743123"
        target="_blank"
        rel="noreferrer"
        className="whatsapp"
        aria-label="WhatsApp Laloona Collection"
      >
        WA
      </a>

      <footer className="footer">
        <div>
          <h2>LALOONA</h2>
          <p>
            Premium handmade Peshawari chappals crafted with tradition, leather
            and pride.
          </p>
          <p>Main Bazar, Khall, Lower Dir, Pakistan</p>
        </div>
        <div>
          <h4>Customer Care</h4>
          <Link href="/contact">Contact Us</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/shipping">Shipping &amp; Returns</Link>
        </div>
        <div>
          <h4>Visit Us</h4>
          <a href="tel:+923179743123">+92 317 9743123</a>
          <a href="https://wa.me/923179743123">WhatsApp Support</a>
        </div>
        <p className="copyright">
          © {new Date().getFullYear()} Laloona Collection by Adil Shah.
        </p>
      </footer>
    </>
  );
}
