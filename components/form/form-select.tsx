'use client';

import * as React from 'react';
import { useController, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Select, type SelectOption } from '@/components/ui/select';
import { FormField } from './form-field';

export interface FormSelectProps<T extends FieldValues> extends Omit<React.ComponentProps<'select'>, 'name' | 'children'> {
  name: Path<T>;
  control: Control<T>;
  options: SelectOption[];
  label?: string;
  description?: string;
  placeholder?: string;
}

function FormSelect<T extends FieldValues>({
  name,
  control,
  options,
  label,
  description,
  placeholder,
  className,
  id,
  ...props
}: FormSelectProps<T>) {
  const {
    field,
    fieldState: { error },
  } = useController({ name, control });

  const selectId = id || name;

  return (
    <FormField
      label={label}
      description={description}
      error={error?.message}
      required={props.required}
      htmlFor={selectId}
      className={className}
    >
      <Select
        id={selectId}
        options={options}
        placeholder={placeholder}
        aria-invalid={!!error}
        {...field}
        {...props}
      />
    </FormField>
  );
}

export { FormSelect };
