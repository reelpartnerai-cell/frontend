'use client';

import { CheckCircle2, FileText, Film, ImageIcon, Loader2, Paperclip, X, AlertCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ASSET_TYPE_LABELS, UPLOAD_RULES } from '@/constants';
import type { UploadItem } from '@/hooks/use-file-uploads';
import { cn } from '@/lib/utils';
import type { AssetType } from '@/types/domain';
import { formatBytes } from '@/utils/format';

const iconFor = (t: AssetType) => (t.includes('VIDEO') ? Film : t === 'BRAND_GUIDELINE' ? FileText : ImageIcon);

interface Props {
  types: AssetType[];
  items: UploadItem[];
  onAdd: (files: File[], type: AssetType) => string[];
  onRemove: (id: string) => void;
}

export function FileUploader({ types, items, onAdd, onRemove }: Props) {
  const inputs = useRef<Partial<Record<AssetType, HTMLInputElement | null>>>({});
  const [problems, setProblems] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {types.map((t) => {
          const Icon = iconFor(t);
          const rule = UPLOAD_RULES[t];
          const multiple = t === 'PRODUCT_IMAGE' || t === 'PRODUCT_VIDEO' || t === 'OTHER';
          return (
            <div key={t}>
              <input
                ref={(el) => {
                  inputs.current[t] = el;
                }}
                id={`file-${t}`}
                type="file"
                hidden
                multiple={multiple}
                accept={rule.accept.join(',')}
                data-testid={`file-input-${t}`}
                onChange={(e) => {
                  setProblems(onAdd(Array.from(e.target.files ?? []), t));
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => inputs.current[t]?.click()}
                className="flex w-full items-center gap-3 rounded-lg border border-dashed border-input bg-background/40 p-3 text-left transition-colors hover:border-violet-400/60 hover:bg-accent/30"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-violet-500/15 text-violet-300">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{ASSET_TYPE_LABELS[t]}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {rule.accept.map((a) => a.split('/')[1].replace('quicktime', 'mov').replace('jpeg', 'jpg')).join(', ')} · max {rule.maxMb} MB
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {problems.length > 0 && (
        <ul role="alert" className="space-y-1 text-xs text-destructive">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <ul className="space-y-2" aria-label="Attached files">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 rounded-lg border bg-card/60 px-3 py-2 text-sm">
              <Paperclip className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate">{i.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {ASSET_TYPE_LABELS[i.assetType]} · {formatBytes(i.file.size)}
                  {i.status === 'error' && <span className="text-destructive"> · {i.error}</span>}
                </p>
                {i.status === 'uploading' && (
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-accent" role="progressbar" aria-valuenow={i.progress} aria-valuemin={0} aria-valuemax={100}>
                    <div className={cn('h-full bg-brand-gradient transition-all')} style={{ width: `${i.progress}%` }} />
                  </div>
                )}
              </div>
              {i.status === 'uploading' && <Loader2 className="size-4 animate-spin text-violet-300" aria-label="Uploading" />}
              {i.status === 'done' && <CheckCircle2 className="size-4 text-emerald-400" aria-label="Uploaded" />}
              {i.status === 'error' && <AlertCircle className="size-4 text-destructive" aria-label="Failed" />}
              <Button type="button" variant="ghost" size="icon" className="size-7" onClick={() => onRemove(i.id)} aria-label={`Remove ${i.file.name}`}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
