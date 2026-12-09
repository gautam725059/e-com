import type { StoredOrder } from "./orderStore";

// New-order email alert to the store owner, sent via Resend's HTTP API.
//
// Env (server-only):
//   RESEND_API_KEY      — from resend.com → API Keys. Unset = alerts disabled.
//   ORDER_ALERT_EMAIL   — where alerts go. Without a verified domain, Resend
//                         only delivers to the email the Resend account uses.
//   ORDER_ALERT_FROM    — optional; defaults to Resend's shared test sender.
const env = process.env;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export async function sendOrderAlert(order: StoredOrder): Promise<void> {
  const apiKey = env.RESEND_API_KEY;
  const to = env.ORDER_ALERT_EMAIL;
  if (!apiKey || !to) return;

  const paid = order.payment_status === "paid";
  const payment = paid ? `Paid online (${order.payment_id})` : "Cash on Delivery";

  const rows = order.items
    .map((it) => {
      const opts = [it.variant, it.color].filter(Boolean).join(", ");
      return `<tr><td style="padding:4px 8px">${esc(it.name)}${opts ? ` <small>(${esc(opts)})</small>` : ""}</td>
        <td style="padding:4px 8px;text-align:center">${it.qty}</td>
        <td style="padding:4px 8px;text-align:right">${inr(it.price * it.qty)}</td></tr>`;
    })
    .join("");

  const html = `
    <h2 style="margin:0 0 8px">New order ${esc(order.order_number)}</h2>
    <p style="margin:0 0 16px"><b>${inr(order.total)}</b> · ${esc(payment)}</p>
    <table style="border-collapse:collapse;border:1px solid #ddd">
      <tr style="background:#f5f5f5"><th style="padding:4px 8px;text-align:left">Item</th><th style="padding:4px 8px">Qty</th><th style="padding:4px 8px;text-align:right">Amount</th></tr>
      ${rows}
      <tr><td colspan="2" style="padding:4px 8px;text-align:right">Subtotal</td><td style="padding:4px 8px;text-align:right">${inr(order.subtotal)}</td></tr>
      <tr><td colspan="2" style="padding:4px 8px;text-align:right">Shipping</td><td style="padding:4px 8px;text-align:right">${inr(order.shipping)}</td></tr>
      <tr><td colspan="2" style="padding:4px 8px;text-align:right"><b>Total</b></td><td style="padding:4px 8px;text-align:right"><b>${inr(order.total)}</b></td></tr>
    </table>
    <h3 style="margin:16px 0 4px">Customer</h3>
    <p style="margin:0">
      ${esc(order.customer_name)}<br>
      Phone: <a href="tel:${esc(order.phone)}">${esc(order.phone)}</a><br>
      ${order.email ? `Email: ${esc(order.email)}<br>` : ""}
      ${esc(order.address)}<br>
      ${esc(order.city)}, ${esc(order.state)} – ${esc(order.pincode)}
    </p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.ORDER_ALERT_FROM || "Shanya Orders <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      subject: `🛒 New order ${order.order_number} — ${inr(order.total)} (${paid ? "Paid" : "COD"})`,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
