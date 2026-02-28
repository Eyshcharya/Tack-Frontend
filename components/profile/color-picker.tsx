'use client';

import { useRef, useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';

interface ColorPickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function normalizeHex(hex: string): string {
  if (!hex) return '';
  let normalized = hex.toUpperCase();
  if (!normalized.startsWith('#')) {
    normalized = '#' + normalized;
  }
  if (/^#[A-F0-9]{3}$/.test(normalized)) {
    normalized = '#' + normalized[1] + normalized[1] + normalized[2] + normalized[2] + normalized[3] + normalized[3];
  }
  return normalized;
}

export function ColorPicker({ value = '', onChange, placeholder = '#000000' }: ColorPickerProps) {
  const colorInputRef = useRef<HTMLInputElement>(null);
  const [textValue, setTextValue] = useState(value);

  useEffect(() => {
    setTextValue(value);
  }, [value]);

  function handleColorChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = normalizeHex(e.target.value);
    setTextValue(newValue);
    onChange(newValue);
  }

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setTextValue(newValue);
    const normalized = normalizeHex(newValue);
    if (/^#[A-Fa-f0-9]{6}$/.test(normalized)) {
      onChange(normalized);
    } else if (newValue === '') {
      onChange('');
    }
  }

  function handleTextBlur() {
    if (textValue) {
      const normalized = normalizeHex(textValue);
      if (/^#[A-Fa-f0-9]{6}$/.test(normalized)) {
        setTextValue(normalized);
        onChange(normalized);
      }
    }
  }

  const displayColor = /^#[A-Fa-f0-9]{6}$/i.test(normalizeHex(textValue)) ? normalizeHex(textValue) : '#000000';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => colorInputRef.current?.click()}
        className="size-9 shrink-0 rounded-md border border-input shadow-xs transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ backgroundColor: displayColor }}
        aria-label="Pick color"
      >
        <input
          ref={colorInputRef}
          type="color"
          value={displayColor}
          onChange={handleColorChange}
          className="sr-only"
          tabIndex={-1}
        />
      </button>
      <Input
        type="text"
        value={textValue}
        onChange={handleTextChange}
        onBlur={handleTextBlur}
        placeholder={placeholder}
        className="flex-1 font-mono uppercase"
        maxLength={7}
      />
    </div>
  );
}
