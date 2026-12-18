// Sends the file-sharing email through the Resend REST API.
// The API key lives only in server environment variables, and the sharing
// URL (which contains the secret in its fragment) is never logged.

const RESEND_API_URL = "https://api.resend.com/emails";

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * @param {{ to: string, shareUrl: string, fileName: string, expiresAt?: Date | null }} input
 */
export async function sendShareEmail({ to, shareUrl, fileName, expiresAt }) {
  if (!isEmailConfigured()) {
    const error = new Error("Email delivery is not configured on the server.");
    error.code = "EMAIL_NOT_CONFIGURED";
    throw error;
  }

  const expiryText = expiresAt
    ? `This link expires on ${new Date(expiresAt).toUTCString()}.`
    : "This link does not expire.";

  // No tracking pixels, no analytics, no rewritten links: the URL must reach
  // the recipient exactly as generated.
  const html = `
    <p>Hello,</p>
    <p>A file named <strong>${escapeHtml(fileName)}</strong> was shared with you.</p>
    <p><a href="${escapeHtml(shareUrl)}">Open the shared file</a></p>
    <p>${escapeHtml(expiryText)}</p>
    <p>No account is needed. The file is decrypted in your browser.</p>
    <p>Anyone with this link can open the file, so please do not forward it.</p>
  `;

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: [to],
      subject: `A file was shared with you: ${fileName}`,
      html,
    }),
  });

  if (!response.ok) {
    // Deliberately no URL and no secret in the error message.
    const error = new Error(`Email delivery failed (Resend status ${response.status}).`);
    error.code = "EMAIL_SEND_FAILED";
    throw error;
  }
}
