"use client";
import { useFormStatus } from "react-dom";
export default function Submit({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending}>{pending ? "Working…" : text + " →"}</button>
  );
}
