import React, { useState } from 'react';
import { signInAdmin } from '../firebase/authService';
import { isFirebaseConfigured } from '../firebase/config';
import { AdminProfile } from '../types/bakery';
import { Lock, Mail, Key, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (profile: AdminProfile) => void;
  onBackToPublicSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToPublicSite }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isConfigured = isFirebaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const profile = await signInAdmin(email, password);
      onLoginSuccess(profile);
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = (role: 'owner' | 'assistant') => {
    setEmail(role === 'owner' ? 'owner@unusualdesserts.com' : 'assistant@unusualdesserts.com');
    setPassword('demo-password-123');
  };

  return (
    <div className="min-h-screen bg-brand-ivory flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-brand-biscuit">
      
      {/* Return to public site */}
      <div className="max-w-md w-full mx-auto mb-6">
        <button
          onClick={onBackToPublicSite}
          className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-brand-espresso/70 hover:text-brand-dark transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to UNUSUAL Bakery Website</span>
        </button>
      </div>

      <div className="max-w-md w-full mx-auto bg-brand-cream rounded-3xl p-8 sm:p-10 border editorial-border shadow-soft-xl space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-brand-espresso text-brand-cream mx-auto flex items-center justify-center shadow-soft-sm">
            <Lock className="w-5 h-5 text-brand-biscuit" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            UNUSUAL Admin Portal
          </h1>
          <p className="text-xs text-brand-sage uppercase tracking-wider">
            Private Bakery Management
          </p>
        </div>

        {/* Configuration Notice Badge */}
        {!isConfigured && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="flex items-center space-x-1.5 font-semibold">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Setup & Demonstration Mode Active</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Firebase credentials are not yet configured in <code>.env</code>. You can test the complete management workflow right now using the demo accounts below!
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('owner')}
                className="px-2.5 py-1 bg-amber-200/70 hover:bg-amber-300 text-amber-900 rounded-lg text-[10px] font-semibold transition-colors"
              >
                Fill Owner Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('assistant')}
                className="px-2.5 py-1 bg-amber-200/70 hover:bg-amber-300 text-amber-900 rounded-lg text-[10px] font-semibold transition-colors"
              >
                Fill Assistant Demo
              </button>
            </div>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-dark uppercase tracking-wider mb-1">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brand-espresso/40 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. owner@unusualdesserts.com"
                className="w-full bg-brand-ivory border editorial-border rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-dark uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-brand-espresso/40 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-brand-ivory border editorial-border rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-caramel"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center space-x-2 bg-brand-espresso hover:bg-brand-dark text-brand-cream py-3.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider shadow-soft-sm transition-all disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-brand-biscuit" />
                <span>Log In to Admin Portal</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-[11px] text-brand-sage space-y-1">
          <p>Private system for bakery owner & authorized staff.</p>
          <p>No public self-registration.</p>
        </div>

      </div>
    </div>
  );
};
