"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { api } from "@/lib/client-api";

/** "Quero achar": adds the box to (or removes it from) the wishlist. */
export function WishButton({ slug, initial }: { slug: string; initial: boolean }) {
  const router = useRouter();
  const [wanted, setWanted] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const next = !wanted;
    setWanted(next);
    try {
      await api(next ? "PUT" : "DELETE", `/boxes/${slug}/wishlist`);
      router.refresh();
    } catch {
      setWanted(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="secondary"
      icon={wanted ? "check" : "bandeira"}
      block
      onClick={toggle}
      disabled={busy}
      aria-pressed={wanted}
    >
      {wanted ? "Na lista Quero achar" : "Quero achar"}
    </Button>
  );
}

/** Spoiler hint: hidden until the reader chooses to reveal it. */
export function Spoiler({ hint }: { hint: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className={open ? "spoiler is-open" : "spoiler"}
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
    >
      <Icon name={open ? "olho" : "olho-fechado"} size={20} />
      <span className="grow">
        <span className="strong">Dica extra (spoiler)</span>
        <span className="spoiler__text" aria-hidden={!open}>
          {open ? hint : "A dica aparece aqui quando você tocar."}
        </span>
      </span>
      <span className="small brand">{open ? "Ocultar" : "Toque para revelar"}</span>
    </button>
  );
}

/** Offline copy and printing of the clue, for trails without signal. */
export function ClueTools({ name, text }: { name: string; text: string }) {
  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pista-${name.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="wrap no-print">
      <Button variant="secondary" size="sm" icon="download" onClick={download}>
        Baixar para usar offline
      </Button>
      <Button variant="ghost" size="sm" icon="impressora" onClick={() => window.print()}>
        Imprimir pista
      </Button>
    </div>
  );
}
