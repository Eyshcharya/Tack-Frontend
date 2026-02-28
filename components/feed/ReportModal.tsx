'use client';

import * as React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useCreateReport } from '@/lib/hooks/useReports';
import { REPORT_REASON_OPTIONS, type ReportReason } from '@/lib/types/report';

const MAX_DESCRIPTION_LENGTH = 1000;

const reportSchema = z
  .object({
    reason: z.enum(['INAPPROPRIATE_CONTENT', 'SPAM', 'HARASSMENT', 'COPYRIGHT', 'OTHER']),
    description: z.string().max(MAX_DESCRIPTION_LENGTH, `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`).optional(),
  })
  .refine(
    (data) => data.reason !== 'OTHER' || (data.description && data.description.trim().length > 0),
    {
      message: 'Please provide a description when selecting "Other"',
      path: ['description'],
    }
  );

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  stitchId: string;
}

export function ReportModal({ isOpen, onClose, stitchId }: ReportModalProps) {
  const [reason, setReason] = React.useState<ReportReason | ''>('');
  const [description, setDescription] = React.useState('');
  const [errors, setErrors] = React.useState<{ reason?: string; description?: string }>({});

  const { mutate: createReport, isPending } = useCreateReport();

  // Reset form when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setReason('');
      setDescription('');
      setErrors({});
    }
  }, [isOpen]);

  // Handle escape key and body scroll lock
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const result = reportSchema.safeParse({ reason: reason || undefined, description });

    if (!result.success) {
      const fieldErrors: { reason?: string; description?: string } = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as 'reason' | 'description';
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    createReport(
      {
        stitchId,
        reason: result.data.reason,
        description: result.data.description?.trim() || undefined,
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  if (!isOpen) return null;

  const selectOptions = REPORT_REASON_OPTIONS.map((opt) => ({
    value: opt.value,
    label: opt.label,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className={cn(
          'bg-card relative flex w-full max-w-md flex-col rounded-xl border shadow-lg',
          'animate-in fade-in-0 zoom-in-95'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-destructive" />
            <h2 className="text-xl font-semibold">Report Content</h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Close modal"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-4">
          <p className="text-sm text-muted-foreground">
            Help us understand what&apos;s wrong with this content. Your report will be reviewed by our team.
          </p>

          {/* Reason Select */}
          <div className="space-y-2">
            <Label htmlFor="report-reason">
              Reason <span className="text-destructive">*</span>
            </Label>
            <Select
              id="report-reason"
              options={selectOptions}
              placeholder="Select a reason..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value as ReportReason);
                if (errors.reason) {
                  setErrors((prev) => ({ ...prev, reason: undefined }));
                }
              }}
              aria-invalid={!!errors.reason}
              disabled={isPending}
            />
            {errors.reason && (
              <p className="text-sm text-destructive">{errors.reason}</p>
            )}
          </div>

          {/* Description Textarea */}
          <div className="space-y-2">
            <Label htmlFor="report-description">
              Description {reason === 'OTHER' && <span className="text-destructive">*</span>}
            </Label>
            <Textarea
              id="report-description"
              value={description}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= MAX_DESCRIPTION_LENGTH) {
                  setDescription(value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }
              }}
              placeholder="Provide additional details about why you're reporting this content..."
              className="min-h-24"
              aria-invalid={!!errors.description}
              disabled={isPending}
            />
            <div className="flex items-center justify-between">
              {errors.description ? (
                <p className="text-sm text-destructive">{errors.description}</p>
              ) : (
                <span />
              )}
              <span className={cn(
                'text-xs',
                description.length >= MAX_DESCRIPTION_LENGTH ? 'text-destructive' : 'text-muted-foreground'
              )}>
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Submit Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
