import { API_URL, ApiError, apiRequest, apiRequestBlob } from "@/lib/api";
export async function listFiles() {
    const data = await apiRequest("/api/files");
    return data.files;
}
export async function getFileMetadata(id) {
    const data = await apiRequest(`/api/files/${id}`);
    return data.file;
}
export async function deleteFile(id) {
    await apiRequest(`/api/files/${id}`, {
        method: "DELETE",
    });
}
export async function downloadEncryptedFileBlob(id) {
    return apiRequestBlob(`/api/files/${id}/download`);
}
export function uploadEncryptedFile(input) {
    // Use XMLHttpRequest so we can report real upload progress.
    return new Promise((resolve, reject) => {
        const form = new FormData();
        const bytes = new Uint8Array(input.ciphertext);
        const blob = new Blob([bytes], { type: "application/octet-stream" });
        form.append("ciphertext", blob, "encrypted.bin");
        form.append("originalName", input.originalName);
        form.append("mimeType", input.mimeType);
        form.append("sizeBytes", String(input.sizeBytes));
        form.append("iv", input.iv);
        form.append("salt", input.salt);
        form.append("wrappedDek", input.wrappedDek);
        form.append("wrapIv", input.wrapIv);
        form.append("kdfAlgorithm", input.kdfAlgorithm);
        form.append("kdfMemoryCost", String(input.kdfMemoryCost));
        form.append("kdfTimeCost", String(input.kdfTimeCost));
        form.append("kdfParallelism", String(input.kdfParallelism));
        form.append("kdfHashLength", String(input.kdfHashLength));
        form.append("encryptionAlgorithm", input.encryptionAlgorithm);
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_URL}/api/files/upload`);
        xhr.withCredentials = true; // send HttpOnly session cookie
        xhr.upload.onprogress = (event) => {
            if (!event.lengthComputable)
                return;
            const percent = Math.round((event.loaded / event.total) * 100);
            input.onUploadProgress?.(percent);
        };
        xhr.onerror = () => {
            reject(new ApiError("Could not connect to the server.", 0));
        };
        xhr.onload = () => {
            let data = {};
            try {
                data = JSON.parse(xhr.responseText);
            }
            catch {
                // ignore parse error; handled below
            }
            if (xhr.status < 200 || xhr.status >= 300) {
                reject(new ApiError(data.error ?? "Upload failed.", xhr.status));
                return;
            }
            if (!data.file) {
                reject(new ApiError("Upload failed: invalid server response.", xhr.status));
                return;
            }
            resolve(data.file);
        };
        xhr.send(form);
    });
}
