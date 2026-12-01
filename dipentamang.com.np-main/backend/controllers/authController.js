// backend/controllers/authController.js
import { createRequire } from 'module';
import mongoose from 'mongoose';
import User from '../models/User.js';

const require = createRequire(import.meta.url);
let disposableDomains = [];
try {
  disposableDomains = require('disposable-email-domains');
} catch (e) {
  disposableDomains = [
    'mailinator.com',
    'tempmail.com',
    '10minutemail.com',
    'guerrillamail.com',
    'dispostable.com',
    'trashmail.com',
    'yopmail.com',
    'temp-mail.org'
  ];
}

// In-memory fallback store if MongoDB is not connected locally
const fallbackUsers = new Map();
fallbackUsers.set('dipentmg4676@gmail.com', {
  _id: 'admin_dipen_1',
  name: 'Dipen Tamang',
  email: 'dipentmg4676@gmail.com',
  phone: '9800000000',
  password: 'Upgrade2B1'
});

export const handleUserSignup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // 1. Sanitize & Normalize Inputs
    const cleanEmail = email?.trim().toLowerCase();
    const cleanPhone = phone?.trim();

    // 2. Validate Email Domain against Disposable Email Database
    const emailDomain = cleanEmail?.split('@')[1];
    if (disposableDomains.includes(emailDomain)) {
      return res.status(400).json({
        success: false,
        field: 'email',
        message: 'Temporary or disposable email accounts are not permitted. Please register with a valid email.'
      });
    }

    const isDbConnected = mongoose.connection.readyState === 1;

    // 3. Prevent Duplicate Phone Number
    if (isDbConnected) {
      const existingPhone = await User.findOne({ phone: cleanPhone });
      if (existingPhone) {
        return res.status(409).json({
          success: false,
          field: 'phone',
          message: 'This phone number is already registered to an existing account.'
        });
      }
    } else {
      const duplicatePhone = Array.from(fallbackUsers.values()).find(u => u.phone === cleanPhone);
      if (duplicatePhone) {
        return res.status(409).json({
          success: false,
          field: 'phone',
          message: 'This phone number is already registered to an existing account.'
        });
      }
    }

    // 4. Prevent Duplicate Email Address
    if (isDbConnected) {
      const existingEmail = await User.findOne({ email: cleanEmail });
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          field: 'email',
          message: 'This email address is already registered.'
        });
      }
    } else {
      const duplicateEmail = fallbackUsers.get(cleanEmail);
      if (duplicateEmail) {
        return res.status(409).json({
          success: false,
          field: 'email',
          message: 'This email address is already registered.'
        });
      }
    }

    // 5. Create User Account
    let newUserId;
    if (isDbConnected) {
      const newUser = await User.create({
        name,
        email: cleanEmail,
        phone: cleanPhone,
        password // Ensure hashing with bcrypt prior to save
      });
      newUserId = newUser._id;
    } else {
      newUserId = 'user_' + Date.now();
      fallbackUsers.set(cleanEmail, {
        _id: newUserId,
        name,
        email: cleanEmail,
        phone: cleanPhone,
        password
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      userId: newUserId
    });

  } catch (error) {
    // Handle unexpected database duplicate key errors (code 11000)
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyValue || {})[0] || 'field';
      return res.status(409).json({
        success: false,
        field: duplicateField,
        message: `This ${duplicateField} is already associated with another account.`
      });
    }

    return res.status(500).json({ success: false, message: 'Server error during signup.' });
  }
};
