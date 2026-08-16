import { useState } from 'react';

import { AuthLayout } from '@/components/auth/AuthLayout';
import { OTPVerification } from '@/components/auth/OTPVerification';
import { PhoneNumberForm } from '@/components/auth/PhoneNumberForm';
import { normalizeIndianPhone, sendOtp, verifyOtp, type AuthStep } from '@/lib/auth';

export function Login({ onAuthenticated }: { onAuthenticated: (phoneNumber: string) => void }) {
  const [authStage, setAuthStage] = useState<AuthStep>('AUTHENTICATION_REQUIRED');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [resendKey, setResendKey] = useState(0);

  const handleContinue = async (value: string) => {
    const normalized = normalizeIndianPhone(value);
    const result = await sendOtp(normalized);

    if (!result.success) {
      throw new Error(result.message ?? 'Unable to send OTP right now.');
    }

    setPhoneNumber(normalized);
    setAuthStage('OTP_SENT');
  };

  const handleVerifyOtp = async (otp: string) => {
    const result = await verifyOtp(phoneNumber, otp);

    if (result.success) {
      onAuthenticated(phoneNumber);
    }

    return result;
  };

  const handleResendOtp = async () => {
    const result = await sendOtp(phoneNumber);

    if (!result.success) {
      throw new Error(result.message ?? 'Unable to resend OTP right now.');
    }

    setResendKey((current) => current + 1);
  };

  if (authStage === 'AUTHENTICATION_REQUIRED') {
    return (
      <AuthLayout
        title="Welcome to Nepali Momo"
        subtitle="Enter your mobile number to continue. We will send a one-time password for secure access."
      >
        <PhoneNumberForm onSubmit={handleContinue} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify your number"
      subtitle="Enter the 6-digit OTP sent to your mobile number."
    >
      <OTPVerification
        key={resendKey}
        phoneNumber={phoneNumber}
        onBack={() => setAuthStage('AUTHENTICATION_REQUIRED')}
        onVerify={handleVerifyOtp}
        onResendOtp={handleResendOtp}
      />
    </AuthLayout>
  );
}
