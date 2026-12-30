"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap">
      <h2>Connection interrupted</h2>
      <p>Check your history before resubmitting.</p>
      <button onClick={reset}>Try again</button>{" "}
      <a href="/contact">Contact us</a>
    </section>
  );
}
