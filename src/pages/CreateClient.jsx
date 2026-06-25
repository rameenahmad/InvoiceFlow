import { useState } from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

const AVATAR_COLORS = [
  'bg-purple-500/20 text-purple-400',
  'bg-blue-500/20 text-blue-400',
  'bg-green-500/20 text-green-400',
  'bg-yellow-500/20 text-yellow-400',
  'bg-red-500/20 text-red-400',
  'bg-pink-500/20 text-pink-400',
];

export default function CreateClient() {
  const { closeCreateClient, addClient, clients } = useStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Company name is required';
    if (!form.email.trim()) newErrors.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email address';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    return newErrors;
  };

  const handleSave = () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const initials = form.name
      .split(' ')
      .map(w => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const colorIndex = clients.length % AVATAR_COLORS.length;

    const newClient = {
      id: `c${Date.now()}`,
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address || 'No address provided',
      totalInvoiced: 0,
      invoicesCount: 0,
      initials,
      colorClass: AVATAR_COLORS[colorIndex],
    };

    addClient(newClient);
    closeCreateClient();
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Add Client</h1>
          <p className="text-textSecondary mt-1">Fill in the details to add a new client</p>
        </div>
        <button
          onClick={closeCreateClient}
          className="text-textSecondary hover:text-white transition-colors bg-slate-800/50 p-2 rounded-full hover:bg-slate-700"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      <div className="bg-surface p-8 rounded-2xl border border-slate-800 shadow-lg space-y-6">
        {/* Company Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
            Company Name
          </label>
          <input
            name="name"
            type="text"
            placeholder="e.g. Acme Corp"
            value={form.name}
            onChange={handleChange}
            className={`w-full bg-background border rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-all ${
              errors.name ? 'border-danger focus:border-danger focus:ring-danger/30' : 'border-slate-700 focus:border-primary/50 focus:ring-primary/30'
            }`}
          />
          {errors.name && <p className="text-danger text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
            Email Address
          </label>
          <input
            name="email"
            type="email"
            placeholder="e.g. john@acme.com"
            value={form.email}
            onChange={handleChange}
            className={`w-full bg-background border rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-all ${
              errors.email ? 'border-danger focus:border-danger focus:ring-danger/30' : 'border-slate-700 focus:border-primary/50 focus:ring-primary/30'
            }`}
          />
          {errors.email && <p className="text-danger text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
            Phone Number
          </label>
          <input
            name="phone"
            type="text"
            placeholder="e.g. +1 555-0101"
            value={form.phone}
            onChange={handleChange}
            className={`w-full bg-background border rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-all ${
              errors.phone ? 'border-danger focus:border-danger focus:ring-danger/30' : 'border-slate-700 focus:border-primary/50 focus:ring-primary/30'
            }`}
          />
          {errors.phone && <p className="text-danger text-xs mt-1">{errors.phone}</p>}
        </div>

        {/* Billing Address */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
            Billing Address
          </label>
          <textarea
            name="address"
            placeholder="e.g. 123 Corporate Blvd, Suite 500, San Francisco, CA 94105"
            value={form.address}
            onChange={handleChange}
            rows={3}
            className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSave}
            className="flex-1 bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]"
          >
            Save Client
          </button>
          <button
            onClick={closeCreateClient}
            className="flex-1 bg-transparent hover:bg-slate-800 border border-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
