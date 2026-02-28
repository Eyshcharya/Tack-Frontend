'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsModal({ isOpen, onClose }: TermsModalProps) {
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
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

  if (!isOpen) return null;

  return createPortal(
    <div className='fixed inset-0 z-50 overflow-y-auto' onClick={onClose}>
      <div className='fixed inset-0 bg-black/50' aria-hidden='true' />
      <div className='flex min-h-full items-center justify-center p-4'>
        <div
          className={cn(
            'bg-card relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border shadow-lg',
            'animate-in fade-in-0 zoom-in-95',
          )}
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className='flex items-center justify-between border-b px-6 py-4 shrink-0'>
          <h2 className='text-xl font-semibold'>Terms &amp; Conditions</h2>
          <button onClick={onClose} className='text-muted-foreground transition-colors hover:text-foreground' aria-label='Close modal'>
            <X className='size-5' />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className='flex-1 overflow-y-auto px-6 py-4 text-sm text-muted-foreground space-y-6'>
          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>1. Introduction &amp; Acceptance</h3>
            <p>
              Welcome to Tack, a fashion-oriented social platform with AI-powered styling assistance. By creating an account and using our services,
              you agree to be bound by these Terms &amp; Conditions. If you do not agree to these terms, please do not create an account or use the
              platform.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>2. Account Registration &amp; Eligibility</h3>
            <p>
              You must be at least 16 years of age to create an account on Tack. You are responsible for maintaining the confidentiality of your
              account credentials and for all activities that occur under your account. You agree to provide accurate and complete information during
              registration and to keep this information up to date.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>3. User-Generated Content &amp; Public Visibility</h3>
            <p>
              All content you post on Tack (&ldquo;stitches&rdquo;) is publicly visible by default. By posting content, you grant Tack a
              non-exclusive, worldwide, royalty-free license to display, distribute, and promote your content within the platform. You are solely
              responsible for the content you post and must ensure it complies with our content standards. Content must not be illegal, harassing,
              defamatory, or infringe on third-party rights.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>4. Facial Analysis &amp; Biometric Data (GDPR)</h3>
            <p>
              Tack offers an optional facial analysis feature that processes your facial image to provide personalized color and style
              recommendations. This feature requires your explicit consent before activation.
            </p>
            <ul className='list-disc list-inside mt-2 space-y-1'>
              <li>
                <strong>Purpose:</strong> Facial analysis is used solely to determine skin tone, undertone, and seasonal color classification for
                personalized styling recommendations.
              </li>
              <li>
                <strong>Processing:</strong> Image processing occurs locally in your browser where possible. Raw facial images are not stored longer
                than necessary for processing.
              </li>
              <li>
                <strong>Right to withdraw:</strong> You may withdraw your consent and request deletion of your facial analysis data at any time
                through your account settings.
              </li>
              <li>
                <strong>Data retention:</strong> Only the derived analysis results (color palette, skin tone classification) are retained. Source
                images are deleted after processing.
              </li>
            </ul>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>5. Personal Data &amp; Privacy (GDPR Compliance)</h3>
            <p>We collect and process personal data in accordance with applicable data protection laws, including GDPR.</p>
            <ul className='list-disc list-inside mt-2 space-y-1'>
              <li>
                <strong>Data collected:</strong> Account information (username, email), profile data, content you post, and usage analytics.
              </li>
              <li>
                <strong>Lawful basis:</strong> We process data based on your consent, contractual necessity, and legitimate interests.
              </li>
              <li>
                <strong>Data minimization:</strong> We only collect data that is necessary for providing our services.
              </li>
              <li>
                <strong>Your rights:</strong> You have the right to access, rectify, erase, restrict processing, and port your personal data. Contact
                our Data Protection Officer at dpo@tack.com.
              </li>
            </ul>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>6. AI Styling Assistant</h3>
            <p>
              Tack provides an AI-powered styling assistant that uses your profile information and facial analysis results (if provided) to generate
              personalized style recommendations. The AI assistant does not make automated decisions with legal or similarly significant effects. All
              recommendations are suggestions only.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>7. Intellectual Property</h3>
            <p>
              You retain ownership of all content you create and post on Tack. By posting, you grant Tack a license to display and distribute your
              content within the platform as described in Section 3. Tack&apos;s branding, design, and underlying technology remain the property of
              Tack.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>8. Prohibited Conduct</h3>
            <p>You agree not to:</p>
            <ul className='list-disc list-inside mt-2 space-y-1'>
              <li>Harass, bully, or intimidate other users</li>
              <li>Impersonate other individuals or entities</li>
              <li>Scrape, crawl, or use automated means to access the platform without permission</li>
              <li>Post spam, misleading content, or malware</li>
              <li>Attempt to gain unauthorized access to other accounts or platform systems</li>
              <li>Use the platform for any illegal purpose</li>
            </ul>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>9. Termination</h3>
            <p>
              Tack reserves the right to suspend or terminate your account if you violate these terms. You may delete your account at any time through
              your account settings, which will trigger deletion of your personal data in accordance with our data retention policies.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>10. Limitation of Liability</h3>
            <p>
              Tack is provided &ldquo;as is&rdquo; without warranties of any kind. To the maximum extent permitted by law, Tack shall not be liable
              for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform. Style recommendations
              are provided for informational purposes only.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>11. Changes to Terms</h3>
            <p>
              We may update these Terms &amp; Conditions from time to time. We will notify you of significant changes via email or platform
              notification. Your continued use of Tack after changes are posted constitutes acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h3 className='text-base font-semibold text-foreground mb-2'>12. Governing Law &amp; Contact</h3>
            <p>
              These terms are governed by applicable law in your jurisdiction. For questions or concerns regarding these terms, please contact us at
              legal@tack.com.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className='border-t px-6 py-4 shrink-0'>
          <Button onClick={onClose} className='w-full'>
            Close
          </Button>
        </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
