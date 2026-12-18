// Turns decrypted bytes into a normal browser download.
export function triggerBrowserDownload(bytes, fileName, mimeType) {
  const copy = new Uint8Array(bytes); // plain ArrayBuffer-backed copy
  const blob = new Blob([copy.buffer], {
    type: mimeType || "application/octet-stream",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName || "download";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
