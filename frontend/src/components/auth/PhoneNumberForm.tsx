import { useState } from 'react';
import { ArrowRight, Loader2, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isValidIndianMobile } from '@/lib/auth';

export function PhoneNumberForm({
  onSubmit,
}: {
  onSubmit: (phoneNumber: string) => Promise<void>;
}) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(digits);
    if (error) setError('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValidIndianMobile(phoneNumber)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await onSubmit(phoneNumber);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : 'Unable to send OTP right now. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label className="auth-input-label" htmlFor="phone-number">
        Mobile number
      </label>

      <div className="auth-phone-input-wrap">
        <div className="auth-country-code" aria-label="Country code">+91</div>
        <Input
          id="phone-number"
          inputMode="numeric"
          autoComplete="tel"
          autoFocus
          value={phoneNumber}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="98765 43210"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'phone-number-error' : undefined}
          className="auth-phone-input"
        />
      </div>

      <div className="auth-helper-row">
        <Smartphone className="h-4 w-4" />
        <span>We will send a one-time password to this number.</span>
      </div>

      {error ? (
        <div id="phone-number-error" className="auth-error" role="alert">
          {error}
        </div>
      ) : null}

      <Button type="submit" className="auth-submit-button" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending OTP...
          </>
        ) : (
          <>
            Continue
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
