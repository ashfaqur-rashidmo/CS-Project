import { apiRequest, apiRequestBlob } from "@/lib/api";

// Owner endpoints (session cookie required).

export function createShare(input) {
  return apiRequest("/api/shares", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function listShares() {
  const data = await apiRequest("/api/shares");
  return data.shares;
}

export function revokeShare(shareId) {
  return apiRequest(`/api/shares/${shareId}`, { method: "DELETE" });
}

export function resendShareEmail({ shareId, sharingSecret, wrappedFileKey, wrapIv }) {
  return apiRequest(`/api/shares/${shareId}/email`, {
    method: "POST",
    body: JSON.stringify({ sharingSecret, wrappedFileKey, wrapIv }),
  });
}

// Public recipient endpoints (no account needed).

export async function getShareMetadata(shareId) {
  const data = await apiRequest(`/api/share/${shareId}`);
  return data.share;
}

export function downloadSharedFileBlob(shareId) {
  return apiRequestBlob(`/api/share/${shareId}/download`);
}
