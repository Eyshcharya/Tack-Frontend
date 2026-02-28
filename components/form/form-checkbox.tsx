'use client';

import * as React from 'react';
import { useController, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

export interface FormCheckboxProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
  className?: string;
  disabled?: boolean;
}

function FormCheckbox<T extends FieldValues>({
  name,
  control,
  label,
  description,
  className,
  disabled,
}: FormCheckboxProps<T>) {
  const {
    field: { ref: fieldRef, ...field },
    fieldState: { error },
  } = useController({ name, control });

  return (
    <div className={cn('grid gap-2', className)}>
      <Checkbox
        id={name}
        label={label}
        checked={field.value}
        onCheckedChange={field.onChange}
        onBlur={field.onBlur}
        name={field.name}
        ref={fieldRef}
        disabled={disabled}
        aria-invalid={!!error}
      />
      {description && !error && <p className="text-sm text-muted-foreground ml-6">{description}</p>}
      {error && <p className="text-sm text-destructive ml-6">{error?.message}</p>}
    </div>
  );
}

export { FormCheckbox };
