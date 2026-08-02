"use client";

import { useState } from "react";
import { api, getError } from "@/lib/client-api";
import { useToast } from "@/app/providers";

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  const submitContact = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await api.post("/contact", form);
    if (res.ok) {
      toast(res.data.message as string);
      setForm({ name: "", phone: "", message: "" });
    } else {
      toast(getError(res), "error");
    }
  };

  return (
    <section className="container page section">
      <div className="page-heading">
        <p className="eyebrow">GET IN TOUCH</p>
        <h1>Visit or Contact Us</h1>
        <p>We would love to hear from you.</p>
      </div>
      <div className="contact-layout">
        <div className="contact-info">
          <h2>Laloona Collection by Adil Shah</h2>
          <p>📍 Main Bazar, Khall, Lower Dir, Pakistan</p>
          <p>
            Phone: <a href="tel:+923179743123">+92 317 9743123</a>
          </p>
          <p>Owner: Sayed Adil Shah</p>
        </div>
        <form className="contact-form" onSubmit={submitContact}>
          <input
            required
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <textarea
            required
            placeholder="How can we help?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <button className="btn btn-dark">✉ Send Message</button>
        </form>
      </div>
    </section>
  );
}
