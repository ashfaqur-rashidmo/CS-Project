/** Converts a byte count into a short, human-readable size. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  // Show one decimal place, but drop a trailing ".0".
  return `${size.toFixed(1).replace(/\.0$/, "")} ${units[unitIndex]}`;
}

/** Returns a percentage (0-100) of storage used. */
export function getStoragePercentage(usedBytes: number, totalBytes: number) {
  if (totalBytes <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((usedBytes / totalBytes) * 100));
}
