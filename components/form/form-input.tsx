'use client';

import * as React from 'react';
import { useController, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FormField } from './form-field';

export interface FormInputProps<T extends FieldValues> extends Omit<React.ComponentProps<'input'>, 'name'> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
}

function FormInput<T extends FieldValues>({
  name,
  control,
  label,
  description,
  className,
  id,
  ...props
}: FormInputProps<T>) {
  const {
    field,
    fieldState: { error },
  } = useController({ name, control });

  const inputId = id || name;

  return (
    <FormField
      label={label}
      description={description}
      error={error?.message}
      required={props.required}
      htmlFor={inputId}
      className={className}
    >
      <Input
        id={inputId}
        aria-invalid={!!error}
        {...field}
        {...props}
      />
    </FormField>
  );
}

export { FormInput };
