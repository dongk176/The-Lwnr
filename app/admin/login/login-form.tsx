"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        setErrorMessage(payload.message || "Login failed.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Login failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="admin-form admin-login-form" onSubmit={handleSubmit}>
      <div className="admin-field">
        <label htmlFor="admin-password">PASSWORD</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete="current-password"
        />
      </div>

      <button type="submit" className="admin-submit-btn" disabled={isSubmitting}>
        {isSubmitting ? "VERIFYING..." : "ENTER ADMIN"}
      </button>

      {errorMessage ? <p className="admin-error-text">{errorMessage}</p> : null}
    </form>
  );
}
