export type AuthStep = 'AUTHENTICATION_REQUIRED' | 'OTP_SENT' | 'AUTHENTICATED';

export type SendOtpResponse = {
  success: boolean;
  message?: string;
};

export type VerifyOtpResponse = {
  success: boolean;
  message?: string;
  isNewUser?: boolean;
};

function getIndianMobileDigits(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, '');

  if (digits.startsWith('91') && digits.length > 10) {
    return digits.slice(2).slice(-10);
  }

  return digits.slice(-10);
}

export function normalizeIndianPhone(phoneNumber: string): string {
  const digits = getIndianMobileDigits(phoneNumber);
  return digits ? `+91${digits}` : '';
}

export function formatIndianPhone(phoneNumber: string): string {
  const digits = getIndianMobileDigits(phoneNumber);
  if (digits.length !== 10) return phoneNumber;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function isValidIndianMobile(phoneNumber: string): boolean {
  const digits = getIndianMobileDigits(phoneNumber);
  return /^\d{10}$/.test(digits) && /^[6-9]/.test(digits);
}

export async function sendOtp(phoneNumber: string): Promise<SendOtpResponse> {
  const normalized = normalizeIndianPhone(phoneNumber);

  await new Promise((resolve) => setTimeout(resolve, 900));

  if (!normalized || !isValidIndianMobile(normalized)) {
    return {
      success: false,
      message: 'Please enter a valid Indian mobile number.',
    };
  }

  return {
    success: true,
    message: `OTP sent to ${formatIndianPhone(normalized)}.`,
  };
}

export async function verifyOtp(phoneNumber: string, otp: string): Promise<VerifyOtpResponse> {
  const normalized = normalizeIndianPhone(phoneNumber);

  await new Promise((resolve) => setTimeout(resolve, 900));

  if (!normalized || !isValidIndianMobile(normalized)) {
    return {
      success: false,
      message: 'Please enter a valid phone number before verifying the OTP.',
    };
  }

  if (!/^\d{6}$/.test(otp)) {
    return {
      success: false,
      message: 'Please enter a valid 6-digit OTP.',
    };
  }

  const mockedOtp = '123456';
  if (otp !== mockedOtp) {
    return {
      success: false,
      message: 'The OTP you entered is incorrect. Please try again.',
    };
  }

  return {
    success: true,
    message: 'OTP verified successfully.',
    isNewUser: false,
  };
}
