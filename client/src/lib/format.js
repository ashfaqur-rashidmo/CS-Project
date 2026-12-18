/** Returns up to two initials for a display name (e.g. "Alex Morgan" -> "AM"). */
export function getInitials(name) {
    return name
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}
/** Converts a byte count into a short, human-readable size. */
export function formatFileSize(bytes) {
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
