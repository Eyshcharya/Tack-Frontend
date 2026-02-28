'use client';

import * as React from 'react';
import { useController, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormTextareaProps<T extends FieldValues> extends Omit<React.ComponentProps<'textarea'>, 'name'> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
  showCount?: boolean;
}

function FormTextarea<T extends FieldValues>({
  name,
  control,
  label,
  description,
  showCount,
  maxLength,
  className,
  id,
  ...props
}: FormTextareaProps<T>) {
  const {
    field,
    fieldState: { error },
  } = useController({ name, control });

  const textareaId = id || name;
  const currentLength = typeof field.value === 'string' ? field.value.length : 0;

  return (
    <div className={cn('grid gap-2', className)}>
      {(label || (showCount && maxLength)) && (
        <div className="flex items-center justify-between">
          {label && (
            <Label htmlFor={textareaId}>
              {label}
              {props.required && <span className="text-destructive ml-1">*</span>}
            </Label>
          )}
          {showCount && maxLength && (
            <span className="text-sm text-muted-foreground">
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      )}
      <Textarea
        id={textareaId}
        aria-invalid={!!error}
        maxLength={maxLength}
        {...field}
        {...props}
      />
      {description && !error && <p className="text-sm text-muted-foreground">{description}</p>}
      {error && <p className="text-sm text-destructive">{error?.message}</p>}
    </div>
  );
}

export { FormTextarea };
