import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { X, User, Phone, ShieldCheck, ArrowRight, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';

type Step = 'form' | 'otp';

export default function AuthModal() {
  const { authModalMode, closeAuthModal, login, register, sendOtp, openAuthModal } = useAuth();
  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authModalMode) {
      setStep('form');
      setError('');
    }
  }, [authModalMode]);

  const isRegister = authModalMode === 'register';

  const handleSendOtp = async () => {
    setError('');
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    const ok = await sendOtp(mobile);
    setLoading(false);
    if (ok) {
      setStep('otp');
    } else {
      setError('Could not send OTP. Use 123456 for demo.');
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (step === 'form') {
      if (isRegister && !name.trim()) {
        setError('Please enter your name.');
        return;
      }
      await handleSendOtp();
      return;
    }
    setLoading(true);
    const ok = isRegister
      ? await register(name.trim(), mobile, otp)
      : await login(mobile, otp);
    setLoading(false);
    if (ok) {
      resetAndClose();
    } else {
      setError('Invalid OTP. Use 123456 for demo.');
    }
  };

  const resetAndClose = () => {
    setStep('form');
    setName('');
    setMobile('');
    setOtp('');
    setError('');
    closeAuthModal();
  };

  if (!authModalMode) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-header/40 backdrop-blur-sm animate-fade-in" 
      onClick={resetAndClose}
    >
      <div
        className="glass-dark border border-white/10 rounded-[2.5rem] shadow-2xl max-w-md w-full p-8 relative overflow-hidden group"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background blobs */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-header/20 rounded-full blur-3xl group-hover:bg-header/30 transition-colors" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-accent-primary/10 rounded-full blur-3xl group-hover:bg-accent-primary/20 transition-colors" />

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">
                {isRegister ? 'Join CrowdAi' : 'Welcome Back'}
              </h2>
              <p className="mt-2 text-white/60 text-sm font-medium">
                {isRegister ? 'Standard User Registration' : 'Standard User Login'}
              </p>
            </div>
            <button
              onClick={resetAndClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all border border-white/5 shadow-sm"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-5">
            {step === 'form' ? (
              <>
                {isRegister && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-white/30" />
                      </div>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Mobile Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-white/30" />
                    </div>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Enter mobile"
                      maxLength={14}
                      className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-header/20 border border-header/20 flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-header" />
                  <p className="text-xs text-white/80 font-medium">Verification code sent to <span className="text-white font-bold">{mobile}</span></p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Security Code</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <ShieldCheck className="h-5 w-5 text-white/30" />
                    </div>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit OTP"
                      maxLength={6}
                      className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all text-center tracking-[0.5em] font-bold"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="text-xs font-bold text-header hover:text-header/80 transition-colors uppercase tracking-widest px-1"
                >
                  Change number
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium animate-shake">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <div className="pt-4 flex flex-col gap-3">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-4 px-6 bg-header text-white font-bold rounded-2xl hover:bg-header-dark transition-all shadow-xl shadow-header/20 active:scale-95 flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    {step === 'otp' ? (isRegister ? 'Complete Registration' : 'Access Dashboard') : 'Send Security Code'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              
              {step === 'otp' && (
                <button
                  onClick={resetAndClose}
                  className="w-full py-3 px-6 bg-transparent text-white/40 font-bold rounded-2xl hover:text-white transition-all uppercase text-[10px] tracking-[0.2em]"
                >
                  Cancel Session
                </button>
              )}
            </div>
          </div>

          {step === 'form' && (
            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-sm text-white/40 font-medium">
                {isRegister ? (
                  <>
                    Already part of the system?{' '}
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="text-header font-bold hover:underline"
                    >
                      Log In
                    </button>
                  </>
                ) : (
                  <>
                    Don't have access?{' '}
                    <button
                      type="button"
                      onClick={() => openAuthModal('register')}
                      className="text-header font-bold hover:underline"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
