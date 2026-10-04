'use client';

import { useState } from 'react';
import { registerUser } from '@/lib/api';
import styles from '@/app/register/page.module.css';

/*
 * RegisterForm — the only client component on /register.
 * Validates locally, then calls the lib/api.ts stub, which always
 * rejects with BACKEND_NOT_CONNECTED. Nothing is saved, sent, or stored.
 */

interface FieldErrors {
  registeredName?: string;
  email?: string;
  college?: string;
}

export function RegisterForm() {
  const [registeredName, setRegisteredName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};
    const name = registeredName.trim();
    const mail = email.trim();
    const school = college.trim();

    if (name.length < 2 || name.length > 40) {
      nextErrors.registeredName =
        'Registered name must be 2 to 40 characters.';
    }
    if (mail.length === 0) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (school.length === 0) {
      nextErrors.college = 'College or institution is required.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('');
      return;
    }

    registerUser({ registeredName: name, email: mail, college: school }).catch(
      () => {
        setStatus("Registration isn't open yet. Nothing has been saved.");
      },
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className="text-display-b" htmlFor="registered-name">
          <span className={styles.label}>Registered name</span>
        </label>
        <p className={styles.hint} id="registered-name-hint">
          This is the name used to sign in.
        </p>
        <input
          id="registered-name"
          name="registeredName"
          type="text"
          autoComplete="username"
          required
          minLength={2}
          maxLength={40}
          value={registeredName}
          onChange={(e) => setRegisteredName(e.target.value)}
          aria-invalid={errors.registeredName ? true : undefined}
          aria-describedby={`registered-name-hint${errors.registeredName ? ' registered-name-error' : ''}`}
          className={styles.input}
          placeholder="Registered name"
        />
        {errors.registeredName ? (
          <p className={styles.error} id="registered-name-error">
            {errors.registeredName}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label className="text-display-b" htmlFor="email">
          <span className={styles.label}>Email</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={styles.input}
          placeholder="Email"
        />
        {errors.email ? (
          <p className={styles.error} id="email-error">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label className="text-display-b" htmlFor="college">
          <span className={styles.label}>College or institution</span>
        </label>
        <input
          id="college"
          name="college"
          type="text"
          autoComplete="organization"
          required
          value={college}
          onChange={(e) => setCollege(e.target.value)}
          aria-invalid={errors.college ? true : undefined}
          aria-describedby={errors.college ? 'college-error' : undefined}
          className={styles.input}
          placeholder="College or institution"
        />
        {errors.college ? (
          <p className={styles.error} id="college-error">
            {errors.college}
          </p>
        ) : null}
      </div>

      {status ? (
        <p className={styles.status} role="status" aria-live="polite">
          {status}
        </p>
      ) : (
        <p className={styles.status} role="status" aria-live="polite" hidden>
          No submission yet.
        </p>
      )}

      <button type="submit" className={`text-display-b ${styles.submit}`}>
        Register
      </button>
    </form>
  );
}
