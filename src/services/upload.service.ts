import axios from 'axios';
import { api } from './api-client';
import type { AssetType, UploadAuthorization } from '@/types/domain';

export interface SignedUpload {
  sessionToken: string;
  upload: UploadAuthorization;
  asset: { publicId: string; assetType: AssetType; fileName: string };
}

export interface UploadedAsset {
  publicId: string;
  fileName: string;
  assetType: AssetType;
}

// Plain axios instance: this goes to Cloudinary / the storage adapter, never with our cookies.
const direct = axios.create({ timeout: 10 * 60_000, withCredentials: false });

async function send(upload: UploadAuthorization, file: File, onProgress?: (pct: number) => void): Promise<void> {
  const form = new FormData();
  Object.entries(upload.fields).forEach(([k, v]) => form.append(k, v));
  form.append(upload.fileField, file); // file must come last for Cloudinary
  await direct.post(upload.url, form, {
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  });
}

export const uploadService = {
  /** Authorise on the API, then upload straight to storage. Returns the reference to attach to the enquiry. */
  async uploadEnquiryFile(file: File, assetType: AssetType, sessionToken: string | undefined, onProgress?: (pct: number) => void) {
    const signed = await api.post<SignedUpload>('/uploads/signature', {
      sessionToken, assetType, fileName: file.name, mimeType: file.type, fileSize: file.size,
    });
    await send(signed.upload, file, onProgress);
    return { sessionToken: signed.sessionToken, asset: signed.asset as UploadedAsset };
  },

  /** Admin: upload portfolio media (public delivery) and get the permanent URL back. */
  async uploadPortfolioFile(file: File, kind: 'thumbnail' | 'video', onProgress?: (pct: number) => void) {
    const signed = await api.post<{ upload: UploadAuthorization; finalUrl: string }>('/admin/uploads/signature', { kind, mimeType: file.type, fileSize: file.size });
    await send(signed.upload, file, onProgress);
    return signed.finalUrl;
  },

  accessUrl: (assetId: string) => api.get<{ url: string; expiresAt: string; fileName: string; mimeType: string }>(`/admin/assets/${assetId}/access-url`),
};
