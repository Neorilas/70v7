"use client"

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", backgroundColor: "#F7F4EF", color: "#2A2A28" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ textAlign: "center", maxWidth: "28rem" }}>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "#5C6B4F", marginBottom: "1rem" }}>
              Error inesperado
            </h1>
            <p style={{ fontSize: "1.125rem", color: "#2A2A28", opacity: 0.7, marginBottom: "2rem" }}>
              Algo ha fallado. Inténtalo de nuevo.
            </p>
            <button
              onClick={reset}
              style={{
                border: "2px solid #5C6B4F",
                color: "#5C6B4F",
                padding: "0.75rem 2rem",
                fontSize: "0.875rem",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                cursor: "pointer",
                background: "transparent",
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
