"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#fbf8f3",
          color: "#16213a",
        }}
      >
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>PixelMart ran into a problem</h1>
          <p style={{ color: "#5f6679", marginBottom: 24 }}>
            Please refresh the page or try again in a moment.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#e2552b",
              color: "#fff",
              border: 0,
              borderRadius: 10,
              padding: "10px 20px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}