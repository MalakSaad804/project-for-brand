"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useToast } from "@/app/providers";

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await register(form);
      toast("Welcome to Laloona.");
      router.push("/");
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Registration failed.",
        "error"
      );
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link href="/" className="brand auth-brand">
          <span>LALOONA</span>
          <small>COLLECTION BY ADIL SHAH</small>
        </Link>
        <h1>Create your account</h1>
        <p>Luxury craftsmanship, a seamless shopping experience.</p>

        <input
          required
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          required
          placeholder="Phone Number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          placeholder="Email Address (optional)"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button className="btn btn-dark full">Create Account</button>
        <p>
          Already have an account? <Link href="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}
