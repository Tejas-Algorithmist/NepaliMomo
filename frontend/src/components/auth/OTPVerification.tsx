import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatIndianPhone } from '@/lib/auth';

export function OTPVerification({
  phoneNumber,
  onVerify,
  onBack,
  onResendOtp,
}: {
  phoneNumber: string;
  onVerify: (otp: string) => Promise<{ success: boolean; message?: string }>;
  onBack: () => void;
  onResendOtp: () => Promise<void>;
}) {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  const focusIndex = (index: number) => {
    inputRefs.current[index]?.focus();
    inputRefs.current[index]?.select();
  };

  const updateOtpValue = (value: string, index: number) => {
    const sanitized = value.replace(/\D/g, '').slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = sanitized;
    setOtp(nextOtp);
    setError('');

    if (sanitized && index < otp.length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      focusIndex(index - 1);
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      focusIndex(index - 1);
    }

    if (event.key === 'ArrowRight' && index < otp.length - 1) {
      focusIndex(index + 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);

    if (!pasted) return;

    event.preventDefault();
    const values = Array.from({ length: 6 }, (_, index) => pasted[index] ?? '');
    setOtp(values);
    setError('');
    const nextIndex = Math.min(pasted.length, 5);
    focusIndex(nextIndex);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = otp.join('');

    if (code.length !== 6) {
      setError('Enter the complete 6-digit OTP to continue.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const result = await onVerify(code);
      if (!result.success) {
        setError(result.message ?? 'OTP verification failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;

    setIsResending(true);
    try {
      await onResendOtp();
      setCountdown(30);
      setOtp(Array(6).fill(''));
      setError('');
      focusIndex(0);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-back-row">
        <button type="button" className="auth-back-button" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Change number
        </button>
      </div>

      <div className="auth-otp-heading">
        <div className="auth-checkmark" aria-hidden="true">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div>
          <p className="auth-panel-kicker">OTP</p>
          <h3>Verify your number</h3>
        </div>
      </div>

      <p className="auth-phone-summary">We sent the code to {formatIndianPhone(phoneNumber)}</p>

      <div className="auth-otp-row" aria-label="OTP input">
        {otp.map((value, index) => (
          <Input
            key={`otp-${index}`}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            value={value}
            inputMode="numeric"
            maxLength={1}
            autoComplete="one-time-code"
            onChange={(event) => updateOtpValue(event.target.value, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className="auth-otp-box"
            aria-label={`OTP digit ${index + 1}`}
          />
        ))}
      </div>

      {error ? (
        <div className="auth-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="auth-resend-row">
        {countdown > 0 ? (
          <span>Resend OTP in {countdown}s</span>
        ) : (
          <button type="button" className="auth-resend-link" onClick={handleResend} disabled={isResending}>
            {isResending ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
      </div>

      <Button type="submit" className="auth-submit-button" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying OTP...
          </>
        ) : (
          'Verify OTP'
        )}
      </Button>
    </form>
  );
}
