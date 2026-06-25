import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { supabase } from '../supabase'; // Connected to your real frontend client
import AuthPanel from '../components/AuthPanel';

export default function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('signin'); // 'signin' | 'signup'

  // Sign-in state
  const [siEmail, setSiEmail] = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siShowPw, setSiShowPw] = useState(false);
  const [siLoading, setSiLoading] = useState(false);
  const [siError, setSiError] = useState('');

  // Sign-up state
  const [suName, setSuName] = useState('');
  const [suEmail, setSuEmail] = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suShowPw, setSuShowPw] = useState(false);
  const [suRemember, setSuRemember] = useState(false);
  const [suLoading, setSuLoading] = useState(false);
  const [suError, setSuError] = useState('');

  // LIVE SUPABASE SIGN IN
  const handleSignIn = async (e) => {
    e.preventDefault();
    setSiError('');
    if (!siEmail || !siPassword) { setSiError('Please fill in all fields.'); return; }

    setSiLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: siEmail,
      password: siPassword,
    });

    if (error) {
      setSiError(error.message);
      setSiLoading(false);
    } else {
      setSiLoading(false);
      navigate('/');
    }
  };

  // LIVE SUPABASE SIGN UP (From embedded tab if used)
  const handleSignUp = async (e) => {
    e.preventDefault();
    setSuError('');
    if (!suName || !suEmail || !suPassword) { setSuError('Please fill in all fields.'); return; }
    if (suPassword.length < 8) { setSuError('Password must be at least 8 characters.'); return; }

    setSuLoading(true);
    const { error } = await supabase.auth.signUp({
      email: suEmail,
      password: suPassword,
      options: {
        data: { full_name: suName } // Saves name securely inside user metadata
      }
    });

    if (error) {
      setSuError(error.message);
      setSuLoading(false);
    } else {
      setSuLoading(false);
      alert('Account created! Please check your email for a verification link or sign in.');
      setTab('signin');
    }
  };

  const inputCls = "w-full bg-[#1a2236] border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition-all text-sm";

  return (
    <div className="min-h-screen bg-[#0d1425] flex">
      <div className="flex flex-col justify-center w-full lg:max-w-md px-8 md:px-14 py-12">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center font-black text-white text-base mb-4 shadow-[0_0_20px_rgba(139,92,246,0.4)]">
            IF
          </div>
          <h1 className="text-2xl font-extrabold text-white">Welcome to InvoiceFlow</h1>
          <p className="text-textSecondary text-sm mt-1 text-center">
            Log in to manage your invoices and clients.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700 mb-7">
          <button
            onClick={() => setTab('signin')}
            className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${tab === 'signin' ? 'text-white' : 'text-textSecondary hover:text-white'
              }`}
          >
            Sign In
            {tab === 'signin' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />}
          </button>
          <button
            onClick={() => setTab('signup')}
            className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${tab === 'signup' ? 'text-primary' : 'text-textSecondary hover:text-white'
              }`}
          >
            Sign Up
            {tab === 'signup' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />}
          </button>
        </div>

        {/* Sign In Form */}
        {tab === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            {siError && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-sm px-4 py-2.5 rounded-lg">{siError}</div>
            )}
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" placeholder="Email" value={siEmail} onChange={e => setSiEmail(e.target.value)} className={inputCls} />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={siShowPw ? 'text' : 'password'}
                placeholder="Password"
                value={siPassword}
                onChange={e => setSiPassword(e.target.value)}
                className={`${inputCls} pr-10`}
              />
              <button type="button" onClick={() => setSiShowPw(!siShowPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                {siShowPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={siLoading}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white py-3 rounded-lg font-semibold transition-colors shadow-[0_0_20px_rgba(139,92,246,0.3)] text-sm"
            >
              {siLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* Sign Up Form */}
        {tab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-4">
            {suError && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-sm px-4 py-2.5 rounded-lg">{suError}</div>
            )}
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="Full Name" value={suName} onChange={e => setSuName(e.target.value)} className={inputCls} />
            </div>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" placeholder="alex@example.com" value={suEmail} onChange={e => setSuEmail(e.target.value)} className={inputCls} />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={suShowPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={suPassword}
                onChange={e => setSuPassword(e.target.value)}
                className={`${inputCls} pr-10`}
              />
              <button type="button" onClick={() => setSuShowPw(!suShowPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                {suShowPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={suLoading}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white py-3 rounded-lg font-semibold transition-colors shadow-[0_0_20px_rgba(139,92,246,0.3)] text-sm"
            >
              {suLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
      <AuthPanel />
    </div>
  );
}