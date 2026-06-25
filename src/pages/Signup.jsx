import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Building2 } from 'lucide-react';
import { supabase } from '../supabase';
import AuthPanel from '../components/AuthPanel';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', company: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // LIVE SUPABASE SIGN UP
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    const { error: sbError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.name,
          company_name: form.company
        }
      }
    });

    if (sbError) {
      setError(sbError.message);
      setLoading(false);
    } else {
      setLoading(false);
      alert('Registration successful! Please sign in with your new credentials.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1425] flex">
      <div className="flex flex-col justify-center w-full lg:max-w-[480px] px-8 md:px-14 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center font-black text-white text-sm">
            IF
          </div>
          <span className="text-xl font-bold text-white tracking-wide">InvoiceFlow</span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create an account</h1>
          <p className="text-textSecondary">Start managing invoices in minutes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-danger/10 border border-danger/30 text-danger text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              Full Name <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                name="name"
                type="text"
                placeholder="Alex Johnson"
                value={form.name}
                onChange={handleChange}
                className="w-full bg-[#1a2236] border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Company */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              Company Name <span className="text-slate-600">(optional)</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                name="company"
                type="text"
                placeholder="Acme Corp"
                value={form.company}
                onChange={handleChange}
                className="w-full bg-[#1a2236] border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              Email Address <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                name="email"
                type="email"
                placeholder="alex@company.com"
                value={form.email}
                onChange={handleChange}
                className="w-full bg-[#1a2236] border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              Password <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={handleChange}
                className="w-full bg-[#1a2236] border border-slate-700 rounded-xl pl-11 pr-12 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold transition-colors shadow-[0_0_20px_rgba(139,92,246,0.35)]"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-textSecondary text-sm mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-primary/80 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
      <AuthPanel />
    </div>
  );
}