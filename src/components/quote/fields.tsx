"use client";

import { useId, type ReactNode } from "react";

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  optional?: boolean;
  children: ReactNode;
  legend?: boolean;
}

/** Libellé, aide et message d'erreur communs à tous les champs. */
export function FieldShell({
  label,
  hint,
  error,
  htmlFor,
  optional,
  children,
  legend,
}: FieldShellProps) {
  const Label = legend ? "legend" : "label";
  return (
    <div>
      <Label
        {...(legend ? {} : { htmlFor })}
        className="mb-2 block text-[0.95rem] font-semibold text-olive"
      >
        {label}
        {optional ? (
          <span className="ml-2 text-sm font-normal text-olive-soft">(facultatif)</span>
        ) : null}
      </Label>
      {hint ? <p className="-mt-1 mb-2 text-sm text-olive-soft">{hint}</p> : null}
      {children}
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-[#b3261e]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email" | "text";
  placeholder?: string;
  maxLength?: number;
  optional?: boolean;
}

export function TextField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
  maxLength,
  optional,
}: TextFieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} error={error} htmlFor={id} optional={optional}>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        className="sv-field"
      />
    </FieldShell>
  );
}

interface TextareaFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  hint?: string;
  optional?: boolean;
}

export function TextareaField({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  hint,
  optional,
}: TextareaFieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} error={error} htmlFor={id} hint={hint} optional={optional}>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={6}
        maxLength={4000}
        aria-invalid={error ? true : undefined}
        className="sv-field resize-y"
      />
    </FieldShell>
  );
}

interface ChoiceGroupProps<T extends string> {
  label: string;
  name: string;
  value: T | "";
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
  error?: string;
  columns?: 1 | 2;
  optional?: boolean;
}

/** Choix unique présenté en tuiles (boutons radio natifs, utilisables au clavier). */
export function ChoiceGroup<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
  error,
  columns = 2,
  optional,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <FieldShell label={label} error={error} legend optional={optional}>
        <div className={columns === 2 ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"}>
          {options.map((option) => (
            <label key={option.value} className="sv-choice">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </FieldShell>
    </fieldset>
  );
}
