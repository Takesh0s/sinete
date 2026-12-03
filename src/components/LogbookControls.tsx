"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";
import { STAMP_COLORS, STAMP_COLOR_LABEL, STAMP_GLYPHS, type StampColor } from "@/lib/domain";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Stamp } from "./Stamp";

/** "Livro de registro público" switch. */
export function PublicToggle({ initial }: { initial: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  async function toggle() {
    const next = !on;
    setOn(next);
    try {
      await api("PATCH", "/me", { logbookPublic: next });
      router.refresh();
    } catch {
      setOn(!next);
    }
  }
  return (
    <button type="button" role="switch" aria-checked={on} className="switch" onClick={toggle}>
      <span className="switch__track" aria-hidden>
        <span className="switch__thumb" />
      </span>
      <span className="strong">
        {on ? "Livro de registro público" : "Livro de registro particular"}
      </span>
    </button>
  );
}

/** Signature stamp with the "Trocar carimbo" picker. */
export function SignatureStamp({ color, glyph }: { color: StampColor; glyph: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ color, glyph });
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await api("PATCH", "/me", { stampColor: draft.color, stampGlyph: draft.glyph });
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon="camera"
        onClick={() => setOpen(true)}
        className="no-print"
      >
        Trocar carimbo
      </Button>
      {open && (
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stamp-title"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="modal__panel stack" style={{ "--gap": "20px" } as React.CSSProperties}>
            <div className="row between">
              <h2 className="h3" id="stamp-title">
                Meu carimbo de assinatura
              </h2>
              <button type="button" aria-label="Fechar" onClick={() => setOpen(false)}>
                <Icon name="fechar" size={22} />
              </button>
            </div>
            <div style={{ display: "grid", placeItems: "center" }}>
              <Stamp color={draft.color} glyph={draft.glyph} size={120} />
            </div>
            <div className="glyphs">
              {STAMP_GLYPHS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={draft.glyph === g ? "glyph is-on" : "glyph"}
                  aria-pressed={draft.glyph === g}
                  aria-label={`Desenho: ${g}`}
                  onClick={() => setDraft({ ...draft, glyph: g })}
                >
                  <Icon name={g} size={24} />
                </button>
              ))}
            </div>
            <div className="wrap">
              {STAMP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={draft.color === c ? "chip is-on" : "chip"}
                  aria-pressed={draft.color === c}
                  onClick={() => setDraft({ ...draft, color: c })}
                >
                  <span className={`ink-dot stamp--${c}`} /> {STAMP_COLOR_LABEL[c]}
                </button>
              ))}
            </div>
            <p className="small muted">
              Escolha o símbolo mais parecido com o carimbo que você esculpiu. O envio da foto da
              impressão chega numa próxima etapa.
            </p>
            <Button block onClick={save} disabled={busy}>
              {busy ? "Salvando…" : "Usar este carimbo"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

export function PrintButton() {
  return (
    <Button
      variant="secondary"
      size="sm"
      icon="impressora"
      onClick={() => window.print()}
      className="no-print"
    >
      Imprimir / PDF
    </Button>
  );
}
