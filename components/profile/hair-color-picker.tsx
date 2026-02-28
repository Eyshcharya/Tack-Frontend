'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';

interface HairColorPickerProps {
  value?: string;
  onChange: (value: string) => void;
}

interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

function hexToHsl(hex: string): HSL {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 50 };

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0,
    g = 0,
    b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else if (h >= 300 && h < 360) {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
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

export function HairColorPicker({ value = '', onChange }: HairColorPickerProps) {
  const satLightRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const [isDraggingSatLight, setIsDraggingSatLight] = useState(false);
  const [isDraggingHue, setIsDraggingHue] = useState(false);
  const [textValue, setTextValue] = useState(value);

  const normalizedValue = normalizeHex(value);
  const initialHsl = normalizedValue && /^#[A-F0-9]{6}$/.test(normalizedValue) ? hexToHsl(normalizedValue) : { h: 30, s: 50, l: 40 };

  const [hsl, setHsl] = useState<HSL>(initialHsl);

  // Sync external value changes
  useEffect(() => {
    setTextValue(value);
    const normalized = normalizeHex(value);
    if (normalized && /^#[A-F0-9]{6}$/.test(normalized)) {
      setHsl(hexToHsl(normalized));
    }
  }, [value]);

  const updateColor = useCallback(
    (newHsl: HSL) => {
      setHsl(newHsl);
      const hex = hslToHex(newHsl.h, newHsl.s, newHsl.l);
      setTextValue(hex);
      onChange(hex);
    },
    [onChange],
  );

  const handleSatLightInteraction = useCallback(
    (clientX: number, clientY: number) => {
      if (!satLightRef.current) return;

      const rect = satLightRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const y = Math.max(0, Math.min(clientY - rect.top, rect.height));

      const s = Math.round((x / rect.width) * 100);
      const l = Math.round(100 - (y / rect.height) * 100);

      updateColor({ ...hsl, s, l });
    },
    [hsl, updateColor],
  );

  const handleHueInteraction = useCallback(
    (clientX: number) => {
      if (!hueRef.current) return;

      const rect = hueRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const h = Math.round((x / rect.width) * 360);

      updateColor({ ...hsl, h });
    },
    [hsl, updateColor],
  );

  // Mouse event handlers for saturation/lightness
  const handleSatLightMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingSatLight(true);
    handleSatLightInteraction(e.clientX, e.clientY);
  };

  // Mouse event handlers for hue
  const handleHueMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingHue(true);
    handleHueInteraction(e.clientX);
  };

  // Global mouse move and up handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSatLight) {
        handleSatLightInteraction(e.clientX, e.clientY);
      }
      if (isDraggingHue) {
        handleHueInteraction(e.clientX);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingSatLight(false);
      setIsDraggingHue(false);
    };

    if (isDraggingSatLight || isDraggingHue) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSatLight, isDraggingHue, handleSatLightInteraction, handleHueInteraction]);

  // Touch event handlers
  const handleSatLightTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDraggingSatLight(true);
    const touch = e.touches[0];
    handleSatLightInteraction(touch.clientX, touch.clientY);
  };

  const handleHueTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDraggingHue(true);
    const touch = e.touches[0];
    handleHueInteraction(touch.clientX);
  };

  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (isDraggingSatLight) {
        handleSatLightInteraction(touch.clientX, touch.clientY);
      }
      if (isDraggingHue) {
        handleHueInteraction(touch.clientX);
      }
    };

    const handleTouchEnd = () => {
      setIsDraggingSatLight(false);
      setIsDraggingHue(false);
    };

    if (isDraggingSatLight || isDraggingHue) {
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDraggingSatLight, isDraggingHue, handleSatLightInteraction, handleHueInteraction]);

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setTextValue(newValue);
    const normalized = normalizeHex(newValue);
    if (/^#[A-Fa-f0-9]{6}$/.test(normalized)) {
      setHsl(hexToHsl(normalized));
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

  const displayColor = hslToHex(hsl.h, hsl.s, hsl.l);
  const hueColor = hslToHex(hsl.h, 100, 50);

  // Calculate cursor positions
  const satLightCursorX = `${hsl.s}%`;
  const satLightCursorY = `${100 - hsl.l}%`;
  const hueCursorX = `${(hsl.h / 360) * 100}%`;

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        {/* Saturation/Lightness gradient area */}
        <div
          ref={satLightRef}
          className="relative h-40 flex-1 rounded-md cursor-crosshair select-none border border-input"
          style={{
            background: `
              linear-gradient(to top, #000, transparent),
              linear-gradient(to right, #fff, ${hueColor})
            `,
          }}
          onMouseDown={handleSatLightMouseDown}
          onTouchStart={handleSatLightTouchStart}
          role="slider"
          aria-label="Color saturation and lightness"
          aria-valuetext={`Saturation ${hsl.s}%, Lightness ${hsl.l}%`}
          tabIndex={0}
        >
          {/* Cursor indicator */}
          <div
            className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3)] pointer-events-none"
            style={{
              left: satLightCursorX,
              top: satLightCursorY,
              backgroundColor: displayColor,
            }}
          />
        </div>

        {/* Color preview */}
        <div
          className="size-40 shrink-0 rounded-md border border-input shadow-xs"
          style={{ backgroundColor: displayColor }}
          aria-label={`Selected color: ${displayColor}`}
        />
      </div>

      {/* Hue slider */}
      <div
        ref={hueRef}
        className="relative h-4 rounded-md cursor-ew-resize select-none border border-input"
        style={{
          background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
        }}
        onMouseDown={handleHueMouseDown}
        onTouchStart={handleHueTouchStart}
        role="slider"
        aria-label="Color hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={hsl.h}
        tabIndex={0}
      >
        {/* Hue cursor */}
        <div
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3)] pointer-events-none"
          style={{
            left: hueCursorX,
            backgroundColor: hueColor,
          }}
        />
      </div>

      {/* Hex input */}
      <Input
        type="text"
        value={textValue}
        onChange={handleTextChange}
        onBlur={handleTextBlur}
        placeholder="#8B4513"
        className="font-mono uppercase"
        maxLength={7}
        aria-label="Hex color value"
      />
    </div>
  );
}
