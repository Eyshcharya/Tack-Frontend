'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Upload, X } from 'lucide-react';

interface FaceImageUploadProps {
  currentUrl?: string | null;
  onFileSelect: (file: File | null) => void;
}

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function FaceImageUpload({ currentUrl, onFileSelect }: FaceImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP image');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('Image must be smaller than 5MB');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);
    onFileSelect(file);
  }

  function handleRemove() {
    setPreview(null);
    setError(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  const displayUrl = preview || currentUrl;

  return (
    <div className="space-y-2">
      {displayUrl ? (
        <div className="relative inline-block">
          <Image
            src={displayUrl}
            alt="Face image preview"
            width={128}
            height={128}
            className="h-32 w-auto max-w-full rounded-lg border border-input object-cover"
            unoptimized={displayUrl.startsWith('blob:')}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-md transition-colors hover:bg-destructive/90"
            aria-label="Remove image"
          >
            <X className="size-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-32 w-48 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input bg-muted/30 transition-colors hover:border-primary hover:bg-muted/50"
        >
          <Upload className="size-6 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Upload face image</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={handleChange}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        Upload a clear, front-facing photo for facial analysis. JPEG, PNG, or WebP up to 5MB.
      </p>
    </div>
  );
}
