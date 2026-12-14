'use client';

import { useCallback, useRef, useState } from 'react';
import { ASSET_TYPE_LABELS, MAX_FILES, UPLOAD_RULES } from '@/constants';
import { ApiError } from '@/services/api-client';
import { uploadService, type UploadedAsset } from '@/services/upload.service';
import type { AssetType } from '@/types/domain';
import { randomKey } from '@/utils/format';

export interface UploadItem {
  id: string;
  file: File;
  assetType: AssetType;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  asset?: UploadedAsset;
  error?: string;
}

/** Validates, then uploads files one at a time straight to storage (so one upload session is shared). */
export function useFileUploads() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const itemsRef = useRef<UploadItem[]>([]);
  const sessionRef = useRef<string | undefined>(undefined);
  const chain = useRef<Promise<void>>(Promise.resolve());

  const patch = useCallback((id: string, p: Partial<UploadItem>) => {
    itemsRef.current = itemsRef.current.map((i) => (i.id === id ? { ...i, ...p } : i));
    setItems(itemsRef.current);
  }, []);

  const upload = useCallback(
    async (item: UploadItem) => {
      try {
        const res = await uploadService.uploadEnquiryFile(item.file, item.assetType, sessionRef.current, (progress) => patch(item.id, { progress }));
        sessionRef.current = res.sessionToken;
        patch(item.id, { status: 'done', progress: 100, asset: res.asset });
      } catch (e) {
        const message = e instanceof ApiError ? e.message : 'Upload failed. Please try again.';
        patch(item.id, { status: 'error', error: message });
      }
    },
    [patch],
  );

  const add = useCallback(
    (files: File[], assetType: AssetType): string[] => {
      const problems: string[] = [];
      const rule = UPLOAD_RULES[assetType];
      for (const file of files) {
        if (itemsRef.current.filter((i) => i.status !== 'error').length >= MAX_FILES) {
          problems.push(`You can attach up to ${MAX_FILES} files.`);
          break;
        }
        if (!rule.accept.includes(file.type)) {
          problems.push(`"${file.name}" is not an accepted file type for ${ASSET_TYPE_LABELS[assetType].toLowerCase()}.`);
          continue;
        }
        if (file.size > rule.maxMb * 1024 * 1024) {
          problems.push(`"${file.name}" is larger than ${rule.maxMb} MB.`);
          continue;
        }
        const item: UploadItem = { id: randomKey(), file, assetType, status: 'uploading', progress: 0 };
        itemsRef.current = [...itemsRef.current, item];
        setItems(itemsRef.current);
        chain.current = chain.current.then(() => upload(item));
      }
      return problems;
    },
    [upload],
  );

  const remove = useCallback((id: string) => {
    itemsRef.current = itemsRef.current.filter((i) => i.id !== id);
    setItems(itemsRef.current);
  }, []);

  const reset = useCallback(() => {
    itemsRef.current = [];
    sessionRef.current = undefined;
    setItems([]);
  }, []);

  return {
    items,
    add,
    remove,
    reset,
    isUploading: items.some((i) => i.status === 'uploading'),
    hasFailed: items.some((i) => i.status === 'error'),
    assets: items.filter((i) => i.status === 'done' && i.asset).map((i) => i.asset as UploadedAsset),
    sessionToken: () => sessionRef.current,
  };
}
