import { API_URL, ApiError, apiRequest, apiRequestBlob } from "@/lib/api";
import type { VaultFileRecord } from "@/lib/types";

export type UploadEncryptedFileInput = {
  ciphertext: Uint8Array;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  iv: string;
  salt: string;
  wrappedDek: string;
  wrapIv: string;
  kdfAlgorithm: string;
  kdfMemoryCost: number;
  kdfTimeCost: number;
  kdfParallelism: number;
  kdfHashLength: number;
  encryptionAlgorithm: string;
  onUploadProgress?: (percent: number) => void;
};

export async function listFiles(): Promise<VaultFileRecord[]> {
  const data = await apiRequest<{ files: VaultFileRecord[] }>("/api/files");
  return data.files;
}

export async function getFileMetadata(id: string): Promise<VaultFileRecord> {
  const data = await apiRequest<{ file: VaultFileRecord }>(`/api/files/${id}`);
  return data.file;
}

export async function deleteFile(id: string): Promise<void> {
  await apiRequest<{ message: string }>(`/api/files/${id}`, {
    method: "DELETE",
  });
}

export async function downloadEncryptedFileBlob(id: string): Promise<Blob> {
  return apiRequestBlob(`/api/files/${id}/download`);
}

export function uploadEncryptedFile(
  input: UploadEncryptedFileInput
): Promise<VaultFileRecord> {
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
      if (!event.lengthComputable) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      input.onUploadProgress?.(percent);
    };

    xhr.onerror = () => {
      reject(new ApiError("Could not connect to the server.", 0));
    };

    xhr.onload = () => {
      let data: { file?: VaultFileRecord; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText) as { file?: VaultFileRecord; error?: string };
      } catch {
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