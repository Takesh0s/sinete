"use client";

import { Button } from "@/components/Button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container page">
      <div className="empty" style={{ marginBlock: 48 }}>
        <h1 className="h2" style={{ color: "var(--text-primary)" }}>
          Tropeçamos numa raiz
        </h1>
        <p>Algo deu errado do nosso lado. Tente de novo em instantes.</p>
        <Button onClick={reset}>Tentar de novo</Button>
      </div>
    </div>
  );
}
