"use client";
import { useState } from "react";
export function CopyEmailButton({ email }: { email: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied");
    } catch {
      setMessage("Select the address to copy it.");
    }
  }
  return (
    <span className="copy-wrap">
      <button type="button" className="quiet-button" onClick={copy}>
        Copy email
      </button>
      <span role="status">{message}</span>
    </span>
  );
}
