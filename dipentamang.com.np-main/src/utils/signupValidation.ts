// src/utils/signupValidation.ts

// Block common disposable email domains locally before sending API request
export const BANNED_EMAIL_DOMAINS: string[] = [
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'dispostable.com',
  'trashmail.com',
  'yopmail.com',
  'temp-mail.org'
];

export interface SignupValidationInput {
  email?: string;
  phone?: string;
}

export interface SignupValidationResult {
  isValid: boolean;
  errors: {
    email?: string;
    phone?: string;
    [key: string]: string | undefined;
  };
}

export const validateSignupForm = ({ email, phone }: SignupValidationInput): SignupValidationResult => {
  const errors: { email?: string; phone?: string; [key: string]: string | undefined } = {};

  // Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = "Please enter a valid email address.";
  } else {
    const domain = email.split('@')[1]?.toLowerCase();
    if (domain && BANNED_EMAIL_DOMAINS.includes(domain)) {
      errors.email = "Disposable emails are prohibited. Please use a primary email.";
    }
  }

  // Phone number check (10 digits)
  const phoneRegex = /^[0-9]{10}$/;
  if (!phone || !phoneRegex.test(phone.trim())) {
    errors.phone = "Please enter a valid 10-digit phone number.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
