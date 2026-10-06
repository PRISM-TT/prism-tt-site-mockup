"use client";
import { useState } from "react";
import styles from "@/app/sign-in/page.module.css";
export function PasswordField({
  id = "password",
  label = "Password",
  value,
  onChange,
  isNew = false,
}: {
  id?: string;
  label?: string;
  value: string;
  onChange: (v: string) => void;
  isNew?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.passwordWrap}>
        <input
          id={id}
          name={id}
          className={styles.input}
          type={visible ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 12 : undefined}
          maxLength={128}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          className={styles.showPassword}
          type="button"
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
