import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

interface Base {
  label: string;
  help?: ReactNode;
  error?: string;
}

/** "Campo de texto" from the design system (states: default, focus, error). */
export function Field({
  label,
  help,
  error,
  id,
  ...input
}: Base & InputHTMLAttributes<HTMLInputElement>) {
  const fieldId = id ?? input.name;
  const describedBy = error ? `${fieldId}-error` : help ? `${fieldId}-help` : undefined;
  return (
    <div className={error ? "field field--error" : "field"}>
      <label className="label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        className="field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...input}
      />
      {error ? (
        <p className="field__help field__help--error" id={`${fieldId}-error`} role="alert">
          {error}
        </p>
      ) : help ? (
        <p className="field__help" id={`${fieldId}-help`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

export function TextArea({
  label,
  help,
  error,
  id,
  ...input
}: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const fieldId = id ?? input.name;
  return (
    <div className={error ? "field field--error" : "field"}>
      <label className="label" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        id={fieldId}
        className="field__input field__input--area"
        aria-invalid={error ? true : undefined}
        {...input}
      />
      {error ? (
        <p className="field__help field__help--error" role="alert">
          {error}
        </p>
      ) : help ? (
        <p className="field__help">{help}</p>
      ) : null}
    </div>
  );
}
