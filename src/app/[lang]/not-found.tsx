import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div
      className="container page-section"
      style={{
        maxWidth: 560,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "var(--space-4)",
      }}
    >
      <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--color-primary)" }}>
        404
      </h1>
      <p style={{ color: "var(--color-text-muted)" }}>
        الصفحة غير موجودة / This page could not be found.
      </p>
      <div style={{ display: "flex", gap: "var(--space-3)" }}>
        <Link href="/ar" className="btn btn-primary">
          الرئيسية
        </Link>
        <Link href="/en" className="btn btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
