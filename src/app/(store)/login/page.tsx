"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useToast } from "@/app/providers";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [forgot, setForgot] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      if (forgot) {
        toast("If the account exists, reset instructions were sent.");
        return;
      }
      await login(form);
      toast("Welcome back.");
      router.push("/");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Login failed.", "error");
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link href="/" className="brand auth-brand">
          <span>LALOONA</span>
          <small>COLLECTION BY ADIL SHAH</small>
        </Link>
        <h1>{forgot ? "Reset your password" : "Welcome back"}</h1>
        <p>
          {forgot
            ? "Enter your phone number or email address."
            : "Luxury craftsmanship, a seamless shopping experience."}
        </p>

        <input
          required
          placeholder="Phone Number or Email"
          value={form.identifier}
          onChange={(e) => setForm({ ...form, identifier: e.target.value })}
        />
        {!forgot && (
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        )}

        <button className="btn btn-dark full">
          {forgot ? "Send Reset Instructions" : "Login"}
        </button>
        {!forgot && (
          <button
            type="button"
            className="text-button"
            onClick={() => setForgot(true)}
          >
            Forgot password?
          </button>
        )}
        <p>
          New to Laloona?{" "}
          <Link href="/register">Create Account</Link>
        </p>
      </form>
    </section>
  );
}
