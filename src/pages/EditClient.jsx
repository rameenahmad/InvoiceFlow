import { useState } from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

export default function EditClient({ client, onClose }) {
  const [form, setForm] = useState({
    name: client.name,
    email: client.email,
    phone: client.phone,
    address: client.address,
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Company name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    return e;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    useStore.setState(state => ({
      clients: state.clients.map(c =>
        c.id === client.id ? { ...c, ...form } : c
      )
    }));
    onClose();
  };

  const inputBase = (field) =>
    `w-full bg-background border rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-all ${
      errors[field]
        ? 'border-danger focus:border-danger focus:ring-danger/30'
        : 'border-slate-700 focus:border-primary/50 focus:ring-primary/30'
    }`;

  return (
    /* Right-side drawer */
    <div className="fixed inset-0 z-50 flex items-center justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-sm h-full bg-surface border-l border-slate-800 shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-bold text-white">Edit Client</h2>
          <button
            onClick={onClose}
            className="text-textSecondary hover:text-white transition-colors bg-slate-800/50 p-2 rounded-full hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 flex-1">
          {/* Company Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              Company Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Acme Corp"
              className={inputBase('name')}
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
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. john@acme.com"
              className={inputBase('email')}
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
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. +1 555-0101"
              className={inputBase('phone')}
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
              value={form.address}
              onChange={handleChange}
              rows={3}
              placeholder="e.g. 123 Corporate Blvd..."
              className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all resize-none"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-6 border-t border-slate-800 flex gap-3 shrink-0">
          <button
            onClick={handleSave}
            className="flex-1 bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.25)]"
          >
            Save Changes
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-transparent hover:bg-slate-800 border border-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
