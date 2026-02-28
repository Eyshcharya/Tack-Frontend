'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronDown, Send } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { useSubmitInquiry } from '@/lib/hooks/useSupport';
import type { InquiryCategory } from '@/lib/types/admin';

const supportInquirySchema = z.object({
  category: z.string().min(1, 'Please select a category'),
  subject: z.string().min(1, 'Subject is required').max(200, 'Subject must be under 200 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000, 'Message must be under 2000 characters'),
  consent: z.boolean().refine((val) => val === true, {
    message: 'You must consent to data processing to submit an inquiry',
  }),
});

type SupportInquiryPayload = z.infer<typeof supportInquirySchema>;

const FAQ_ITEMS = [
  {
    question: 'How do I create a stitch?',
    answer:
      'Click the "Create" button in the top navigation bar. Add a title, description, upload up to 4 images, select tags, and publish or save as a draft.',
  },
  {
    question: 'Can I edit or delete my stitches?',
    answer:
      'Yes! Click the three-dot menu on any of your stitches to edit or delete them. Edits can update the title, content, images, and tags.',
  },
  {
    question: 'What are drafts?',
    answer:
      'Drafts are unpublished stitches only visible to you. Save a stitch as a draft to finish it later. You can publish it anytime from the Drafts page.',
  },
  {
    question: 'How does the AI Stylist work?',
    answer:
      'The AI Stylist analyzes your facial features and skin tone to recommend colors and styles that complement you. Navigate to the Stylist page to start a chat session.',
  },
  {
    question: 'How do reactions work?',
    answer:
      'You can upvote or downvote any published stitch. Clicking the same reaction again removes it. Comments can be upvoted only.',
  },
  {
    question: 'How do I report inappropriate content?',
    answer:
      'Click the three-dot menu on any stitch and select "Report". Choose a reason and submit. Our team will review the report promptly.',
  },
];

const INQUIRY_CATEGORIES = [
  { value: 'GENERAL', label: 'General Question' },
  { value: 'BUG', label: 'Bug Report' },
  { value: 'FEATURE', label: 'Feature Request' },
  { value: 'ACCOUNT', label: 'Account Issue' },
  { value: 'OTHER', label: 'Other' },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <button
      type='button'
      onClick={() => setIsOpen(!isOpen)}
      className='w-full rounded-lg border p-4 text-left transition-colors hover:bg-accent'
    >
      <div className='flex items-center justify-between gap-4'>
        <span className='text-sm font-medium'>{question}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </div>
      {isOpen && <p className='mt-3 text-sm text-muted-foreground'>{answer}</p>}
    </button>
  );
}

export default function SupportPage() {
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SupportInquiryPayload>({
    resolver: zodResolver(supportInquirySchema),
    defaultValues: { category: '', subject: '', message: '', consent: false as unknown as true },
  });

  const messageValue = watch('message');
  const submitInquiry = useSubmitInquiry();

  const onSubmit = async (data: SupportInquiryPayload) => {
    try {
      await submitInquiry.mutateAsync({
        subject: data.subject,
        category: data.category as InquiryCategory,
        message: data.message,
      });

      toast.success('Your inquiry has been submitted. We\'ll get back to you soon!');
      reset();
    } catch {
      toast.error('Failed to submit inquiry. Please try again.');
    }
  };

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-2xl space-y-8'>
        <div>
          <h1 className='text-2xl font-bold'>Support</h1>
          <p className='mt-1 text-sm text-muted-foreground'>Find answers or reach out to us</p>
        </div>

        {/* FAQ Section */}
        <section className='space-y-3'>
          <h2 className='text-lg font-semibold'>Frequently Asked Questions</h2>
          <div className='space-y-2'>
            {FAQ_ITEMS.map((item) => (
              <FAQItem key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
        </section>

        {/* Contact Form */}
        <section>
          <Card>
            <CardHeader>
              <h2 className='text-lg font-semibold'>Send an Inquiry</h2>
              <p className='text-sm text-muted-foreground'>Can&apos;t find what you&apos;re looking for? Send us a message.</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
                <div className='space-y-2'>
                  <Label htmlFor='category'>Category</Label>
                  <Select
                    id='category'
                    options={INQUIRY_CATEGORIES}
                    placeholder='Select a category'
                    {...register('category')}
                  />
                  {errors.category && <p className='text-xs text-destructive'>{errors.category.message}</p>}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='subject'>Subject</Label>
                  <Input
                    id='subject'
                    placeholder='Brief summary of your inquiry'
                    maxLength={200}
                    {...register('subject')}
                  />
                  {errors.subject && <p className='text-xs text-destructive'>{errors.subject.message}</p>}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='message'>Message</Label>
                  <Textarea
                    id='message'
                    placeholder='Describe your issue or question in detail...'
                    rows={5}
                    maxLength={2000}
                    {...register('message')}
                  />
                  <div className='flex justify-between'>
                    {errors.message && <p className='text-xs text-destructive'>{errors.message.message}</p>}
                    <p className='ml-auto text-xs text-muted-foreground'>{messageValue?.length || 0}/2000</p>
                  </div>
                </div>

                <div className='space-y-2'>
                  <Controller
                    control={control}
                    name='consent'
                    render={({ field }) => (
                      <div className='flex items-start gap-2'>
                        <Checkbox
                          id='consent'
                          checked={field.value === true}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                          aria-invalid={!!errors.consent}
                          className='mt-0.5'
                        />
                        <label htmlFor='consent' className='text-sm leading-snug text-muted-foreground select-none'>
                          I consent to Tack processing the data provided in this form for the purpose of addressing my inquiry, in accordance with our privacy policy.
                        </label>
                      </div>
                    )}
                  />
                  {errors.consent && <p className='text-xs text-destructive'>{errors.consent.message}</p>}
                </div>

                <Button type='submit' disabled={submitInquiry.isPending} className='w-full gap-2'>
                  {submitInquiry.isPending ? 'Sending...' : (
                    <>
                      <Send className='size-4' />
                      Send Inquiry
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
