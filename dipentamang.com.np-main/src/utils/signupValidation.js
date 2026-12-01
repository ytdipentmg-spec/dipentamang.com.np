// src/utils/signupValidation.js

// Block common disposable email domains locally before sending API request
export const BANNED_EMAIL_DOMAINS = [
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'dispostable.com',
  'trashmail.com',
  'yopmail.com',
  'temp-mail.org'
];

export const validateSignupForm = ({ email, phone }) => {
  const errors = {};

  // Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = "Please enter a valid email address.";
  } else {
    const domain = email.split('@')[1]?.toLowerCase();
    if (BANNED_EMAIL_DOMAINS.includes(domain)) {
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
