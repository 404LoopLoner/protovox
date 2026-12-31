/** Client-safe UPI helpers for ProtoVox. This creates a payment intent only;
 * it does not verify that money reached the bank account. */
export const PROTOVOX_UPI_ID =
  process.env.NEXT_PUBLIC_PROTO_VOX_UPI_ID || "geethason064-1@oksbi";
export const PROTOVOX_PAYEE_NAME = "ProtoVox";

export function createUpiPaymentLink(input: {
  amount: number;
  reference: string;
  note?: string;
}) {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }
  if (!input.reference.trim()) throw new Error("A payment reference is required.");
  const params = new URLSearchParams({
    pa: PROTOVOX_UPI_ID,
    pn: PROTOVOX_PAYEE_NAME,
    am: input.amount.toFixed(2),
    cu: "INR",
    tr: input.reference.trim().slice(0, 60),
    tn: (input.note || "ProtoVox order").slice(0, 80),
  });
  return `upi://pay?${params.toString()}`;
}
