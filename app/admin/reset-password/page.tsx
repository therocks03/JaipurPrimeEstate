'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, KeyRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70';

function ResetPasswordContent() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const searchParams = useSearchParams();
  const linkError = searchParams.get('error') === 'invalid_link';

  const [checking, setChecking] = useState(true);
  const [readyToUpdate, setReadyToUpdate] = useState(false);
  const [currentEmail, setCurrentEmail] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requestEmail, setRequestEmail] = useState(ADMIN_EMAIL);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) {
        setCurrentEmail(data.user.email || '');
        setReadyToUpdate(true);
      }
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        setCurrentEmail(session?.user?.email || '');
        setReadyToUpdate(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg('Password updated. Redirecting to Command Center...');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => router.push('/admin'), 1500);
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    const redirectTo = `${window.location.origin}/auth/confirm?next=/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(requestEmail.trim(), {
      redirectTo,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(
      'Reset link requested. Open the latest email in this same browser (Supabase limits built-in resets to ~2/hour).'
    );
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/40 bg-white p-8 shadow-2xl shadow-stone-300/60 space-y-5">
      <div className="text-center space-y-2">
        <span className="inline-flex w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#8C6812] items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </span>
        <h1 className="text-2xl font-semibold text-slate-900">Reset Admin Password</h1>
        <p className="text-xs text-slate-600">
          {readyToUpdate
            ? `Signed in for recovery as ${currentEmail}`
            : 'Request a password recovery link for Jaipur PrimeEstate'}
        </p>
      </div>

      {linkError && !readyToUpdate && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-300 text-xs text-rose-700">
          That reset link is invalid, expired, or was opened in a different browser. Request a fresh
          link below.
        </div>
      )}

      {checking ? (
        <p className="text-center text-xs text-slate-600 py-4">Checking recovery session...</p>
      ) : readyToUpdate ? (
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputCls}
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputCls}
          />
          {errorMsg && <p className="text-xs text-rose-700">{errorMsg}</p>}
          {successMsg && (
            <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
              <Check className="w-3.5 h-3.5" />
              {successMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold py-3 rounded-xl hover:brightness-110 transition text-sm disabled:opacity-60"
          >
            {submitting ? 'Updating...' : 'Save New Password'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSendReset} className="space-y-4">
          <input
            type="email"
            required
            value={requestEmail}
            onChange={(e) => setRequestEmail(e.target.value)}
            className={inputCls}
          />
          {errorMsg && <p className="text-xs text-rose-700">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-emerald-700 leading-relaxed">{successMsg}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold py-3 rounded-xl hover:brightness-110 transition text-sm disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Recovery Email'}
          </button>
        </form>
      )}

      <Link
        href="/admin"
        className="block text-center text-xs text-slate-600 hover:text-[#8C6812] underline pt-1"
      >
        Back to Admin Sign In
      </Link>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center px-4">
      <Suspense fallback={<div className="text-sm text-slate-600">Loading reset screen...</div>}>
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}