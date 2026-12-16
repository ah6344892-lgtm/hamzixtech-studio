"use client";

// Friendly error boundary: never a blank crash page.
export default function ErrorPage({ error, reset }) {
  return (
    <div className="container">
      <div className="page-hero" style={{ textAlign: "center" }}>
        <h1>Something went wrong</h1>
        <p style={{ margin: "0 auto" }}>
          An unexpected error occurred. Your files and text are safe — tools run in your browser.
          کچھ غلط ہو گیا۔ حدث خطأ ما.
        </p>
      </div>
      <p style={{ textAlign: "center", paddingBottom: 40 }}>
        <button type="button" className="btn" onClick={() => reset()}>Try again</button>{" "}
        <a className="btn secondary" href="/">Back to all tools</a>
      </p>
    </div>
  );
}
