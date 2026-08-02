import Link from "next/link";

export default function NotFound() {
  return (
    <section className="empty-state full-page" style={{ minHeight: "100vh" }}>
      <h1>404</h1>
      <h2>This path has left the collection.</h2>
      <Link className="btn btn-dark" href="/">
        Return Home
      </Link>
    </section>
  );
}
