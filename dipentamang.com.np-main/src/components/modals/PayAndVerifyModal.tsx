import React, { useState, useRef } from 'react';
import { X, Download, CheckCircle2, ShieldCheck, AlertCircle, Upload, ArrowRight, Tag } from 'lucide-react';
import { PlanOption, User } from '../../types/index.ts';
import { createPayment, getSystemSettings } from '../../services/storage.ts';

interface PayAndVerifyModalProps {
  plan: PlanOption | null;
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (paymentId: string) => void;
  onOpenAuth: () => void;
}

export const PayAndVerifyModal: React.FC<PayAndVerifyModalProps> = ({
  plan,
  user,
  isOpen,
  onClose,
  onSuccess,
  onOpenAuth
}) => {
  const [reference, setReference] = useState('');
  const [proofImage, setProofImage] = useState<string>('');
  const [applyGroupDiscount20, setApplyGroupDiscount20] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !plan) return null;

  const settings = getSystemSettings();

  const isSinglePlan = plan.key === 'single';

  const isCandidate = user?.role === 'candidate';
  const hasAdmin20DiscountAccess = Boolean(user?.discount20Applied);

  // Price calculations - single plan has no promotions/discounts
  let discountPercent = 0;
  if (!isSinglePlan) {
    if (isCandidate) {
      // For candidates: 20% discount is applied ONLY if Admin granted access from Group Offers & Promotional Discounts
      if (hasAdmin20DiscountAccess) {
        discountPercent = 20;
      } else if (user?.nextPlanDiscount10Eligible && (plan.key === 'full' || plan.key === 'exam_focus')) {
        discountPercent = 10;
      }
    } else {
      // For Admin preview / test
      if (hasAdmin20DiscountAccess || applyGroupDiscount20) {
        discountPercent = 20;
      } else if (user?.nextPlanDiscount10Eligible && (plan.key === 'full' || plan.key === 'exam_focus')) {
        discountPercent = 10;
      }
    }
  }

  const discountAmount = Math.round((plan.priceNpr * discountPercent) / 100);
  const finalPrice = plan.priceNpr - discountAmount;

  const hasActiveRemainingPlan = Boolean(
    user &&
      user.planStatus === 'active' &&
      user.planExpiresAt &&
      new Date(user.planExpiresAt).getTime() > Date.now()
  );
  const isSamePlanKey = Boolean(
    user?.activePlanId === plan.id || (user?.activePlanId && user.activePlanId.includes(plan.key))
  );
  const computedActionType: 'new_plan' | 'upgrade' | 'extend' = hasActiveRemainingPlan
    ? isSamePlanKey
      ? 'extend'
      : 'upgrade'
    : 'new_plan';

  const handleDownloadCard = () => {
    // Generate a downloadable JPG of the official payment card using canvas and authentic QR code
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderCard = (qrImg?: HTMLImageElement) => {
      // Draw card background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 600, 820);

      // Border
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, 560, 780);

      // Header Monogram
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OFFICIAL QR CODE PAYMENT CARD', 300, 75);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('/// DIPEN TAMANG', 300, 110);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('Scan & Pay!', 300, 155);

      // Draw QR Code Image
      const qrSize = 340;
      const qrX = 130;
      const qrY = 175;

      if (qrImg && qrImg.complete && qrImg.naturalWidth > 0) {
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(qrX, qrY, qrSize, qrSize);
      }

      // Bank Badge: NIMB
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('NIMB - Nepal Investment Mega Bank', 300, 560);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`Plan: ${plan.name} (${plan.durationDays} Days)`, 300, 605);

      ctx.fillStyle = '#16a34a';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillStyle = '#1e40af';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('Accepted Payment Methods: eSewa, Khalti, Fonepay and Mobile Banking', 300, 690);

      ctx.fillStyle = '#64748b';
      ctx.font = '13px sans-serif';
      ctx.fillText('Official Account: Dipen Tamang | Phone: +977 9846764676', 300, 720);
      ctx.fillText('Transactions are safe & verified directly by admin.', 300, 745);

      // Trigger download as JPG
      const link = document.createElement('a');
      link.download = `UpskillPro-Payment-QR-${plan.key}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => renderCard(img);
    img.onerror = () => renderCard();
    img.src = '/assets/aistudio/IMG-20260725-WA0000_2c488cc4.jpg';
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Proof screenshot must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    if (!reference.trim()) {
      setErrorMsg('Please enter your transaction reference number or sender name/mobile.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payment = createPayment({
        candidateId: user.id,
        candidateName: user.name,
        candidateEmail: user.email,
        candidatePhone: user.phone,
        planId: plan.id,
        planKey: plan.key,
        planName: `${plan.name} - ${plan.durationDays} Days`,
        durationDays: plan.durationDays,
        originalPrice: plan.priceNpr,
        applyDiscount20: !isSinglePlan && (isCandidate ? hasAdmin20DiscountAccess : (hasAdmin20DiscountAccess || applyGroupDiscount20)),
        applyPromo10NextPlan: !isSinglePlan && Boolean(user.nextPlanDiscount10Eligible && (plan.key === 'full' || plan.key === 'exam_focus')),
        actionType: computedActionType,
        transactionReference: reference.trim(),
        paymentProofUrl: proofImage || undefined
      });

      onSuccess(payment.id);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Payment & Verification
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              Activate {plan.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Plan Summary Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-100 dark:border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white uppercase">
                  {plan.durationDays} Days Plan
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{plan.category}</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                {plan.name}
              </h3>
            </div>

            <div className="text-right">
              {discountPercent > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400 line-through justify-end">
                  <span>NRS {plan.priceNpr.toLocaleString()}</span>
                  <span className="text-emerald-600 font-bold">(-{discountPercent}%)</span>
                </div>
              )}
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                NRS {finalPrice.toLocaleString()}
              </div>
            </div>
          </div>

          {hasActiveRemainingPlan && (
            <div className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {computedActionType === 'extend' ? 'Extend Active Plan' : 'Upgrade Active Plan'}: Once verified by Admin,{' '}
                <strong>+{plan.durationDays} Days</strong> will be added onto your remaining time.
              </span>
            </div>
          )}

          {/* Promotion & Discount Verification (Excluded for Single Plan) */}
          {!isSinglePlan && (
            <div className="space-y-2">
              {/* For Candidate Login: Hide Verification Checkbox; Show Admin-Granted 20% Badge if Authorized */}
              {isCandidate && hasAdmin20DiscountAccess && (
                <div className="p-3.5 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2.5 shadow-2xs">
                  <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold block text-emerald-900 dark:text-emerald-200">
                      20% Group & Promotional Discount Granted
                    </span>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      Administrator Dipen Tamang has authorized 20% discount access (5 Friends Invite / Group) on your account.
                    </span>
                  </div>
                </div>
              )}

              {/* Repeat candidate incentive */}
              {isCandidate && !hasAdmin20DiscountAccess && user?.nextPlanDiscount10Eligible && (
                <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
                  <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>10% repeat Full-Plan completion discount automatically applied!</span>
                </div>
              )}

              {/* Admin Preview Mode: Admin can inspect and toggle verification simulation */}
              {!isCandidate && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Promotion & Discount Verification (Admin Preview Mode)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 flex-1">
                      <input
                        type="checkbox"
                        checked={applyGroupDiscount20}
                        onChange={(e) => setApplyGroupDiscount20(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                          20% Discount (5 Friends Invite / Group)
                        </span>
                        <span className="text-[11px] text-slate-500">Simulate 20% discount calculation</span>
                      </div>
                    </label>

                    {user?.nextPlanDiscount10Eligible && (
                      <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex-1">
                        <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>10% repeat Full-Plan discount</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* OFFICIAL QR PAYMENT CARD with Original Exact NIMB QR Code */}
          <div
            ref={cardRef}
            className="p-6 rounded-3xl bg-white border-2 border-slate-200 shadow-xl text-center space-y-4 max-w-sm mx-auto"
          >
            <div className="border-b border-slate-100 pb-3">
              <div className="w-10 h-10 mx-auto rounded-xl bg-slate-900 text-white font-mono font-black text-lg flex items-center justify-center mb-1">
                DT
              </div>
              <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">
                OFFICIAL QR CODE PAYMENT CARD
              </p>
              <p className="text-sm font-black text-rose-600 tracking-wider">
                /// DIPEN TAMANG
              </p>
            </div>

            <div className="py-1">
              <p className="text-base font-extrabold text-slate-900 mb-2">Scan & Pay!</p>
              {/* Exact Original NIMB QR Code Image */}
              <div className="p-2 sm:p-3 bg-white rounded-2xl border-2 border-slate-200 shadow-sm inline-block">
                <img
                  src="/assets/aistudio/IMG-20260725-WA0000_2c488cc4.jpg"
                  alt="Official NIMB Payment QR Code - Dipen Tamang"
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain mx-auto rounded-xl"
                />
              </div>
            </div>

            {/* Accepted Payment Methods */}
            <div className="p-3 rounded-2xl bg-blue-50/90 border border-blue-200 text-center space-y-1.5">
              <p className="text-xs font-black text-blue-900 tracking-wide">
                Accepted Payment Methods:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs font-bold">
                <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300">eSewa</span>
                <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-purple-800 border border-purple-300">Khalti</span>
                <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 border border-rose-300">Fonepay</span>
                <span className="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 border border-indigo-300">Mobile Banking</span>
              </div>
              <p className="text-[11px] font-medium text-slate-600">
                Accepted Payment Methods: eSewa, Khalti, Fonepay and Mobile Banking
              </p>
            </div>

            {/* Bank details & instructions */}
            <div className="space-y-1 text-xs">
              <p className="font-bold text-rose-700">Nepal Investment Mega Bank (NIMB)</p>
              <p className="font-semibold text-slate-700">Account Holder: Dipen Tamang</p>
              <p className="text-slate-500">Contact / eSewa: +977 9846764676</p>
              <p className="text-[11px] text-slate-400 pt-1">
                THANK YOU FOR YOUR GENEROUS SUPPORT!
                <br />Transactions are safe & encrypted.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadCard}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Official QR Card (JPG)</span>
            </button>
          </div>

          {/* Submission Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {!user ? (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-center space-y-2">
                <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
                  Please sign in or create an account first to link your payment verification.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold"
                >
                  Sign In / Register (18+)
                </button>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Transaction Reference Number / Sender Details *
                  </label>
                  <input
                    type="text"
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. NIMB-TRX-102948 or eSewa / Khalti Ref Number"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Provide the transaction ID from your mobile banking or wallet app.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Optional Payment Screenshot Proof (JPG/PNG)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100 flex items-center gap-2">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{proofImage ? 'Change Proof Image' : 'Choose Screenshot'}</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                    {proofImage && (
                      <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Image attached
                      </span>
                    )}
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <strong className="text-slate-800 dark:text-slate-200">Verification Process:</strong> Once submitted, your payment enters <em>Pending</em> status in the Admin Console. Admin Dipen Tamang will verify the bank transaction and immediately activate your {plan.name} access window.
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <span>Submit For Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
