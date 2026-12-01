import React, { useState } from 'react';
import { Mail, Phone, Globe, Send, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import { getSystemSettings, logAuditEvent } from '../../services/storage.ts';

export const ContactPage: React.FC = () => {
  const settings = getSystemSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logAuditEvent('CONTACT_SUBMIT', name, `Inquiry from ${email}: ${message.substring(0, 50)}...`);
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-16">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          Get in Touch
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Contact Upskill Pro Support
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Inquiries regarding preparation plans, manual payment verification, test preparation, or technical feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Info Cards */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 mx-auto flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Email Us</h3>
          <p className="text-xs text-slate-500">Official correspondence</p>
          <a
            href={`mailto:${settings.contactEmail}`}
            className="text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline block break-all"
          >
            {settings.contactEmail}
          </a>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
            <Phone className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Direct Phone & WhatsApp</h3>
          <p className="text-xs text-slate-500">Fast assistance & verification</p>
          <a
            href={`tel:${settings.contactPhone}`}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline block"
          >
            {settings.contactPhone}
          </a>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 mx-auto flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Official Website</h3>
          <p className="text-xs text-slate-500">Platform deployment domain</p>
          <a
            href={`https://${settings.primaryDomain}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline block"
          >
            {settings.primaryDomain}
          </a>
        </div>
      </div>

      {/* Message Form */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl mx-auto">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1">
          Send a Message to Dipen Tamang
        </h2>
        <p className="text-xs text-slate-500 mb-6">
          We usually reply within one business day.
        </p>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-base text-emerald-900 dark:text-emerald-200">
              Message Received!
            </h3>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Thank you for reaching out. We will get back to you shortly at {email}.
            </p>
            <button
              onClick={() => { setSubmitted(false); setMessage(''); }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Send Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Your Message / Inquiry *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your inquiry or question..."
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
