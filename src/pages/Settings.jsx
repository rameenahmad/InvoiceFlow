import { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  User, Lock, Bell, CreditCard, Shield, Mail, Phone, 
  Trash2, Smartphone, Key, Monitor, ShieldAlert, Check, 
  Plus, X, Trash, Download, Copy, ExternalLink, Eye, EyeOff
} from 'lucide-react';
import clsx from 'clsx';

export default function Settings() {
  const { user, updateUser } = useStore();
  const [activeTab, setActiveTab] = useState('profile');

  // Success/Notification Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- STATE FOR PROFILE TAB ---
  const [profileName, setProfileName] = useState(user.name);
  const [profileUsername, setProfileUsername] = useState(user.username);
  const [profileBio, setProfileBio] = useState(user.bio);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profileSecEmail, setProfileSecEmail] = useState(user.secondaryEmail);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUser({
      name: profileName,
      username: profileUsername,
      bio: profileBio,
      email: profileEmail,
      secondaryEmail: profileSecEmail,
      phone: profilePhone
    });
    triggerToast("Profile information updated successfully!");
  };

  // --- STATE FOR SECURITY TAB ---
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [toggles2FA, setToggles2FA] = useState({ sms: true, authApp: false, hardwareKey: false });
  const [sessions, setSessions] = useState([
    { id: 1, device: 'Chrome on Windows', location: 'San Francisco, CA', time: 'Active now', current: true },
    { id: 2, device: 'Safari on iPhone 15', location: 'New York, NY', time: '2 hours ago', current: false },
    { id: 3, device: 'Firefox on macOS', location: 'London, UK', time: '3 days ago', current: false }
  ]);
  const [connectedApps, setConnectedApps] = useState([
    { id: 1, name: 'GitHub', description: 'Used for importing repository and code integrations.', logoBg: 'bg-slate-700' },
    { id: 2, name: 'Stripe', description: 'Used to process credit card payments for invoices.', logoBg: 'bg-blue-600' },
    { id: 3, name: 'Slack', description: 'Sends automated alerts when invoices are viewed or paid.', logoBg: 'bg-yellow-600' }
  ]);
  const [apiKey, setApiKey] = useState('if_live_51N8pB5Fv2X3A8L9z0q2w1eR...');
  const [showApiKey, setShowApiKey] = useState(false);

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      triggerToast("Please fill in all password fields.");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      triggerToast("New password and confirm password do not match.");
      return;
    }
    setPasswords({ current: '', new: '', confirm: '' });
    triggerToast("Password changed successfully!");
  };

  const terminateSession = (id) => {
    setSessions(sessions.filter(s => s.id !== id));
    triggerToast("Session terminated.");
  };

  const disconnectApp = (id, appName) => {
    setConnectedApps(connectedApps.filter(app => app.id !== id));
    triggerToast(`Disconnected ${appName} access.`);
  };

  const generateApiKey = () => {
    const randomHex = Array.from({length: 24}, () => Math.floor(Math.random()*16).toString(16)).join('');
    setApiKey(`if_live_${randomHex}`);
    triggerToast("New API Key generated successfully!");
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    triggerToast("API Key copied to clipboard.");
  };

  // --- STATE FOR NOTIFICATIONS TAB ---
  const [channels, setChannels] = useState({ email: true, sms: false, push: true });
  const [types, setTypes] = useState({ promotional: false, activity: true, security: true });

  const handleSaveNotifications = () => {
    triggerToast("Notification preferences updated.");
  };

  // --- STATE FOR BILLING TAB ---
  const [paymentMethods, setPaymentMethods] = useState([
    { id: 1, brand: 'Visa', last4: '4242', exp: '12/28', primary: true },
    { id: 2, brand: 'Mastercard', last4: '8888', exp: '08/30', primary: false }
  ]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({ name: '', number: '', exp: '', cvc: '' });

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.name || !newCard.number || !newCard.exp || !newCard.cvc) {
      triggerToast("Please complete the card details.");
      return;
    }
    const cleanNumber = newCard.number.replace(/\s?/g, '');
    const last4 = cleanNumber.slice(-4) || '1111';
    const brand = cleanNumber.startsWith('5') ? 'Mastercard' : 'Visa';
    setPaymentMethods([...paymentMethods, {
      id: Date.now(),
      brand,
      last4,
      exp: newCard.exp,
      primary: paymentMethods.length === 0
    }]);
    setNewCard({ name: '', number: '', exp: '', cvc: '' });
    setShowAddCard(false);
    triggerToast("Payment method added.");
  };

  const deleteCard = (id) => {
    const isPrimary = paymentMethods.find(p => p.id === id)?.primary;
    const remaining = paymentMethods.filter(p => p.id !== id);
    if (isPrimary && remaining.length > 0) {
      remaining[0].primary = true;
    }
    setPaymentMethods(remaining);
    triggerToast("Payment method removed.");
  };

  const makePrimaryCard = (id) => {
    setPaymentMethods(paymentMethods.map(p => ({
      ...p,
      primary: p.id === id
    })));
    triggerToast("Primary payment method updated.");
  };

  const mockInvoices = [
    { id: 'INV-1092', date: 'May 15, 2026', plan: 'Scale Plan (Monthly)', amount: '$49.00', status: 'Paid' },
    { id: 'INV-0984', date: 'Apr 15, 2026', plan: 'Scale Plan (Monthly)', amount: '$49.00', status: 'Paid' },
    { id: 'INV-0871', date: 'Mar 15, 2026', plan: 'Scale Plan (Monthly)', amount: '$49.00', status: 'Paid' },
    { id: 'INV-0763', date: 'Feb 15, 2026', plan: 'Starter Plan (Monthly)', amount: '$29.00', status: 'Paid' },
  ];

  const handleDownloadInvoice = (invId) => {
    triggerToast(`Initiating receipt download for ${invId}...`);
  };

  // Pre-made avatars list for easy profile picture changing simulation
  const avatars = ['AJ', '🦊', '🚀', '💻', '💡'];
  const [activeAvatar, setActiveAvatar] = useState('AJ');

  return (
    <div className="max-w-6xl mx-auto pb-12 relative animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 bg-slate-900 border border-primary/30 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center text-primary">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-textSecondary">Manage your account information, security, alerts, and subscription billing.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-none border-b md:border-b-0 border-slate-800">
            <button
              onClick={() => setActiveTab('profile')}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                activeTab === 'profile'
                  ? "bg-primary/10 text-primary"
                  : "text-textSecondary hover:text-white hover:bg-slate-800/40"
              )}
            >
              <User className="w-4.5 h-4.5" />
              Profile Management
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                activeTab === 'security'
                  ? "bg-primary/10 text-primary"
                  : "text-textSecondary hover:text-white hover:bg-slate-800/40"
              )}
            >
              <Lock className="w-4.5 h-4.5" />
              Account Security
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                activeTab === 'notifications'
                  ? "bg-primary/10 text-primary"
                  : "text-textSecondary hover:text-white hover:bg-slate-800/40"
              )}
            >
              <Bell className="w-4.5 h-4.5" />
              Notifications
            </button>
            <button
              onClick={() => setActiveTab('billing')}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                activeTab === 'billing'
                  ? "bg-primary/10 text-primary"
                  : "text-textSecondary hover:text-white hover:bg-slate-800/40"
              )}
            >
              <CreditCard className="w-4.5 h-4.5" />
              Billing & Subscriptions
            </button>
          </nav>
        </aside>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          
          {/* TAB 1: PROFILE MANAGEMENT */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              
              {/* Profile Info Form */}
              <form onSubmit={handleSaveProfile} className="bg-surface rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-800">
                  <h2 className="text-lg font-bold text-white mb-6">Profile Information</h2>
                  
                  {/* Avatar Picker */}
                  <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                    <div className="w-20 h-20 bg-primary/20 border-2 border-primary/50 text-primary rounded-full flex items-center justify-center font-bold text-3xl shadow-lg shadow-primary/10">
                      {activeAvatar.length === 2 ? activeAvatar : <span className="text-4xl">{activeAvatar}</span>}
                    </div>
                    <div className="text-center sm:text-left">
                      <p className="text-sm font-semibold text-white mb-2">Profile Picture / Icon</p>
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        {avatars.map((av) => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => {
                              setActiveAvatar(av);
                              triggerToast("Avatar updated preview!");
                            }}
                            className={clsx(
                              "w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all border",
                              activeAvatar === av
                                ? "bg-primary text-white border-primary"
                                : "bg-slate-800 hover:bg-slate-700 text-textSecondary border-slate-700"
                            )}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-textSecondary mt-2">Choose an avatar or letter icon for client-facing emails.</p>
                    </div>
                  </div>

                  {/* Text Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-textSecondary mb-2">Display Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-textSecondary mb-2">Username</label>
                      <div className="relative flex">
                        <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-700 bg-slate-800 text-textSecondary text-sm">
                          @
                        </span>
                        <input
                          type="text"
                          value={profileUsername}
                          onChange={(e) => setProfileUsername(e.target.value)}
                          className="w-full bg-background border border-slate-700 rounded-r-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                          required
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-textSecondary mb-2">Bio / Personal Statement</label>
                      <textarea
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                        rows={3}
                        className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm resize-none"
                      />
                      <p className="text-xs text-textSecondary mt-1">Brief bio to display on your invoices or client portals.</p>
                    </div>
                  </div>
                </div>

                {/* Contact Info Header */}
                <div className="p-6 md:p-8 border-b border-slate-800">
                  <h2 className="text-lg font-bold text-white mb-6">Contact Info</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-textSecondary mb-2">Primary Email Address</label>
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-textSecondary mb-2">Secondary Email Address</label>
                      <input
                        type="email"
                        value={profileSecEmail}
                        onChange={(e) => setProfileSecEmail(e.target.value)}
                        className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        placeholder="personal@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-textSecondary mb-2">Phone Number</label>
                      <input
                        type="text"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Save Footer */}
                <div className="p-6 bg-slate-800/30 flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary/95 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)] text-sm"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>

              {/* Account Management section */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <h2 className="text-lg font-bold text-white mb-2">Account Management</h2>
                <p className="text-sm text-textSecondary mb-6">Manage options to export, deactivate, or completely delete your account data.</p>

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800 gap-4">
                    <div>
                      <p className="font-semibold text-white text-sm">Export Account Data</p>
                      <p className="text-xs text-textSecondary">Download a copy of all invoices, client details, and settings logs in JSON/CSV formats.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerToast("Compiling account export bundle. Download will start shortly.")}
                      className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Data
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800 gap-4">
                    <div>
                      <p className="font-semibold text-amber-500 text-sm">Deactivate Account</p>
                      <p className="text-xs text-textSecondary">Temporarily freeze your account, hide public invoice pages, and pause alerts.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDeactivateModal(true)}
                      className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Deactivate
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-red-950/20 rounded-xl border border-red-900/30 gap-4">
                    <div>
                      <p className="font-semibold text-danger text-sm">Delete Account Permanently</p>
                      <p className="text-xs text-textSecondary">Completely destroy your dashboard, invoice records, and payment profiles. This action is irreversible.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      className="bg-danger hover:bg-danger/90 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ACCOUNT SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              
              {/* Password Management */}
              <form onSubmit={handleUpdatePassword} className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <h2 className="text-lg font-bold text-white mb-2">Password Management</h2>
                <p className="text-sm text-textSecondary mb-6">Modify your login password to ensure security standards are met.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  {/* Current Password */}
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-2">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        value={passwords.current}
                        onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                        className="w-full bg-background border border-slate-700 rounded-lg pl-4 pr-10 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white"
                      >
                        {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-2">New Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        value={passwords.new}
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                        className="w-full bg-background border border-slate-700 rounded-lg pl-4 pr-10 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white"
                      >
                        {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-sm font-medium text-textSecondary mb-2">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                        className="w-full bg-background border border-slate-700 rounded-lg pl-4 pr-10 py-2.5 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-white"
                      >
                        {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary/95 text-white px-5 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                  >
                    Update Password
                  </button>
                </div>
              </form>

              {/* Two-Factor Authentication */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-bold text-white">Two-Factor Authentication (2FA)</h2>
                </div>
                <p className="text-sm text-textSecondary mb-6">Enhance your account security by requiring an extra verification method on login.</p>

                <div className="space-y-4">
                  {/* SMS */}
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm flex items-center gap-2">
                          SMS Text Verification
                          <span className="bg-secondary/15 text-secondary px-2 py-0.5 rounded-full text-[10px] font-semibold border border-secondary/20">Active</span>
                        </p>
                        <p className="text-xs text-textSecondary">Verification codes will be sent to your primary phone number.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setToggles2FA({...toggles2FA, sms: !toggles2FA.sms});
                        triggerToast(toggles2FA.sms ? "SMS 2FA disabled." : "SMS 2FA enabled.");
                      }}
                      className={clsx(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                        toggles2FA.sms ? "bg-primary" : "bg-slate-700"
                      )}
                    >
                      <span className={clsx(
                        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        toggles2FA.sms ? "translate-x-5" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Authenticator App */}
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                        <Key className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">Authenticator App</p>
                        <p className="text-xs text-textSecondary">Use apps like Google Authenticator or 1Password to generate time-based codes.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setToggles2FA({...toggles2FA, authApp: !toggles2FA.authApp});
                        triggerToast(toggles2FA.authApp ? "Authenticator App 2FA disabled." : "Authenticator App 2FA setup mode initialized.");
                      }}
                      className={clsx(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                        toggles2FA.authApp ? "bg-primary" : "bg-slate-700"
                      )}
                    >
                      <span className={clsx(
                        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        toggles2FA.authApp ? "translate-x-5" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Hardware Keys */}
                  <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">Hardware Security Keys</p>
                        <p className="text-xs text-textSecondary">Protect your account using physical devices like YubiKeys or Apple FaceID/TouchID.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setToggles2FA({...toggles2FA, hardwareKey: !toggles2FA.hardwareKey});
                        triggerToast(toggles2FA.hardwareKey ? "Hardware Key disabled." : "Hardware Key setup mode initialized.");
                      }}
                      className={clsx(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                        toggles2FA.hardwareKey ? "bg-primary" : "bg-slate-700"
                      )}
                    >
                      <span className={clsx(
                        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        toggles2FA.hardwareKey ? "translate-x-5" : "translate-x-0"
                      )} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Sessions */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <div className="flex items-center gap-3 mb-2">
                  <Monitor className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-bold text-white">Active Sessions</h2>
                </div>
                <p className="text-sm text-textSecondary mb-6">Manage and revoke active login sessions across different devices and locations.</p>

                <div className="divide-y divide-slate-800">
                  {sessions.map((session) => (
                    <div key={session.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                          <Monitor className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm flex items-center gap-2">
                            {session.device}
                            {session.current && (
                              <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full text-[10px] font-semibold">Current Device</span>
                            )}
                          </p>
                          <p className="text-xs text-textSecondary">{session.location} • {session.time}</p>
                        </div>
                      </div>
                      {!session.current && (
                        <button
                          onClick={() => terminateSession(session.id)}
                          className="text-danger hover:bg-danger/10 border border-transparent hover:border-danger/20 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  ))}
                  {sessions.length === 1 && (
                    <div className="py-4 text-center text-xs text-textSecondary">
                      No other active sessions.
                    </div>
                  )}
                </div>
              </div>

              {/* Connected Apps & API Keys */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <h2 className="text-lg font-bold text-white mb-2">Connected Apps & API Keys</h2>
                <p className="text-sm text-textSecondary mb-6">Integrate your invoices and billing flows with external tools, and manage API authorization.</p>

                {/* Connected Apps */}
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-white mb-4">Authorized Third-Party Services</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {connectedApps.map((app) => (
                      <div key={app.id} className="p-4 bg-slate-800/40 border border-slate-800 rounded-xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-xs", app.logoBg)}>
                              {app.name[0]}
                            </div>
                            <span className="font-bold text-white text-sm">{app.name}</span>
                          </div>
                          <p className="text-xs text-textSecondary mb-4 leading-relaxed">{app.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => disconnectApp(app.id, app.name)}
                          className="w-full bg-slate-800 hover:bg-slate-700 text-textSecondary hover:text-danger text-xs font-medium py-1.5 rounded-lg border border-slate-700 transition-colors"
                        >
                          Disconnect App
                        </button>
                      </div>
                    ))}
                    {connectedApps.length === 0 && (
                      <div className="sm:col-span-3 text-center py-6 text-xs text-textSecondary bg-slate-850 rounded-xl border border-dashed border-slate-750">
                        No apps currently connected.
                      </div>
                    )}
                  </div>
                </div>

                {/* API Credentials */}
                <div className="pt-6 border-t border-slate-800">
                  <h3 className="text-sm font-semibold text-white mb-2">Developer API Secret Credentials</h3>
                  <p className="text-xs text-textSecondary mb-4">Use these tokens to communicate programmatically with InvoiceFlow endpoints. Treat this secret key with extreme caution.</p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="flex-1 bg-background border border-slate-700 rounded-lg px-4 py-2.5 font-mono text-sm text-white flex items-center justify-between min-w-0">
                      <span className="truncate">
                        {showApiKey ? apiKey : '••••••••••••••••••••••••••••••••••••••••••••'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="text-textSecondary hover:text-white shrink-0 ml-2"
                      >
                        {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={copyApiKey}
                        className="bg-slate-850 hover:bg-slate-750 text-white border border-slate-700 px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Key
                      </button>
                      <button
                        type="button"
                        onClick={generateApiKey}
                        className="bg-primary hover:bg-primary/95 text-white px-4 py-2.5 rounded-lg text-xs font-semibold shrink-0 transition-colors"
                      >
                        Roll Key
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-800">
                  <h2 className="text-lg font-bold text-white mb-2">Communication Channels</h2>
                  <p className="text-sm text-textSecondary mb-6">Select which delivery methods should receive alerts and system updates.</p>

                  <div className="space-y-4">
                    {/* Email Alerts */}
                    <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                          <Mail className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">Email Notifications</p>
                          <p className="text-xs text-textSecondary">Send notification digests and system reports to primary email address.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setChannels({...channels, email: !channels.email})}
                        className={clsx(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          channels.email ? "bg-primary" : "bg-slate-700"
                        )}
                      >
                        <span className={clsx(
                          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          channels.email ? "translate-x-5" : "translate-x-0"
                        )} />
                      </button>
                    </div>

                    {/* SMS Alerts */}
                    <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                          <Smartphone className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">SMS Messages</p>
                          <p className="text-xs text-textSecondary">Text high-priority security notifications and reminders directly to your phone.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setChannels({...channels, sms: !channels.sms})}
                        className={clsx(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          channels.sms ? "bg-primary" : "bg-slate-700"
                        )}
                      >
                        <span className={clsx(
                          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          channels.sms ? "translate-x-5" : "translate-x-0"
                        )} />
                      </button>
                    </div>

                    {/* Push Alerts */}
                    <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-750 border border-slate-700 rounded-lg flex items-center justify-center text-textSecondary shrink-0">
                          <Bell className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">Browser Push Alerts</p>
                          <p className="text-xs text-textSecondary">Receive prompt desktop popups for invoice interactions.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setChannels({...channels, push: !channels.push})}
                        className={clsx(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          channels.push ? "bg-primary" : "bg-slate-700"
                        )}
                      >
                        <span className={clsx(
                          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          channels.push ? "translate-x-5" : "translate-x-0"
                        )} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Granular types */}
                <div className="p-6 md:p-8 border-b border-slate-800">
                  <h2 className="text-lg font-bold text-white mb-2">Notification Types</h2>
                  <p className="text-sm text-textSecondary mb-6">Gain precise control over which system activities and event updates trigger a notification.</p>

                  <div className="space-y-4">
                    {/* Activity Updates */}
                    <label className="flex items-start gap-3.5 p-4 rounded-xl hover:bg-slate-800/30 transition-colors cursor-pointer select-none border border-slate-800/50">
                      <input
                        type="checkbox"
                        checked={types.activity}
                        onChange={(e) => setTypes({...types, activity: e.target.checked})}
                        className="mt-1 rounded bg-background border-slate-700 text-primary focus:ring-primary/45 w-4.5 h-4.5 focus:ring-offset-background"
                      />
                      <div>
                        <p className="font-semibold text-white text-sm">Activity Alerts</p>
                        <p className="text-xs text-textSecondary leading-normal">Notify when a client views an invoice, pays an invoice, or submits feedback.</p>
                      </div>
                    </label>

                    {/* Security Updates */}
                    <label className="flex items-start gap-3.5 p-4 rounded-xl hover:bg-slate-800/30 transition-colors cursor-pointer select-none border border-slate-800/50">
                      <input
                        type="checkbox"
                        checked={types.security}
                        onChange={(e) => setTypes({...types, security: e.target.checked})}
                        className="mt-1 rounded bg-background border-slate-700 text-primary focus:ring-primary/45 w-4.5 h-4.5 focus:ring-offset-background"
                      />
                      <div>
                        <p className="font-semibold text-white text-sm flex items-center gap-2">
                          Security Updates
                          <span className="text-[10px] text-danger bg-danger/10 px-2 py-0.5 rounded-full border border-danger/25 font-bold">Critical</span>
                        </p>
                        <p className="text-xs text-textSecondary leading-normal">Alert for major events like credential changes, API key rolls, and new active sessions.</p>
                      </div>
                    </label>

                    {/* Promotional */}
                    <label className="flex items-start gap-3.5 p-4 rounded-xl hover:bg-slate-800/30 transition-colors cursor-pointer select-none border border-slate-800/50">
                      <input
                        type="checkbox"
                        checked={types.promotional}
                        onChange={(e) => setTypes({...types, promotional: e.target.checked})}
                        className="mt-1 rounded bg-background border-slate-700 text-primary focus:ring-primary/45 w-4.5 h-4.5 focus:ring-offset-background"
                      />
                      <div>
                        <p className="font-semibold text-white text-sm">Promotional & Marketing Emails</p>
                        <p className="text-xs text-textSecondary leading-normal">Periodic newsletters, new tool announcements, discount packages, and customer research surveys.</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Footer Save */}
                <div className="p-6 bg-slate-800/30 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotifications}
                    className="bg-primary hover:bg-primary/95 text-white px-5 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                  >
                    Save Notification Rules
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: BILLING & SUBSCRIPTIONS */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              
              {/* Plan card summary */}
              <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-slate-900 border border-primary/20 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
                  <div>
                    <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-semibold border border-primary/30">CURRENT SUBSCRIPTION</span>
                    <h3 className="text-2xl font-bold text-white mt-3">Scale Plan (Monthly)</h3>
                    <p className="text-sm text-textSecondary mt-1">Next invoice: $49.00 USD on Jun 15, 2026</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => triggerToast("Pricing plan modal opened (Simulated).")}
                      className="bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-xl font-medium text-xs transition-colors shrink-0 shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                    >
                      Change Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerToast("Cancel subscription process started (Simulated).")}
                      className="bg-transparent hover:bg-slate-800 border border-slate-700 text-white px-4 py-2.5 rounded-xl font-medium text-xs transition-colors shrink-0"
                    >
                      Cancel Sub
                    </button>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl p-6 md:p-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white">Payment Methods</h2>
                    <p className="text-xs text-textSecondary mt-1">Configure credit cards or digital wallets for membership and platform fees.</p>
                  </div>
                  <button
                    onClick={() => setShowAddCard(!showAddCard)}
                    className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {showAddCard ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {showAddCard ? 'Cancel' : 'Add Card'}
                  </button>
                </div>

                {/* Add Card Form inline */}
                {showAddCard && (
                  <form onSubmit={handleAddCard} className="mb-6 p-5 bg-slate-800/40 rounded-2xl border border-slate-800 max-w-xl animate-in slide-in-from-top-4 duration-250">
                    <h3 className="text-sm font-semibold text-white mb-4">New Payment Method</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-textSecondary mb-1.5">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          value={newCard.name}
                          onChange={(e) => setNewCard({...newCard, name: e.target.value})}
                          placeholder="e.g. Alex Johnson"
                          className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary/50 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-textSecondary mb-1.5">Card Number</label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={newCard.number}
                          onChange={(e) => {
                            // Formatting input adding space every 4 digits
                            let val = e.target.value.replace(/\D/g, '');
                            let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
                            setNewCard({...newCard, number: formatted});
                          }}
                          placeholder="4000 1234 5678 9010"
                          className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary/50 text-xs font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-textSecondary mb-1.5">Expiry Date</label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={newCard.exp}
                            onChange={(e) => {
                              let val = e.target.value.replace(/\D/g, '');
                              if (val.length > 2) {
                                val = val.slice(0, 2) + '/' + val.slice(2, 4);
                              }
                              setNewCard({...newCard, exp: val});
                            }}
                            placeholder="MM/YY"
                            className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary/50 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-textSecondary mb-1.5">CVC / CVV</label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={newCard.cvc}
                            onChange={(e) => setNewCard({...newCard, cvc: e.target.value.replace(/\D/g, '')})}
                            placeholder="•••"
                            className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary/50 text-xs"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/95 text-white py-2 rounded-lg font-medium text-xs transition-colors shadow-[0_0_15px_rgba(139,92,246,0.25)]"
                      >
                        Authorize & Add Card
                      </button>
                    </div>
                  </form>
                )}

                {/* Cards list */}
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div key={method.id} className="p-4 bg-slate-800/40 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-8 bg-slate-700 rounded-md flex items-center justify-center font-bold text-[10px] text-white shrink-0 shadow-sm">
                          {method.brand}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm flex items-center gap-2">
                            {method.brand} ending in {method.last4}
                            {method.primary && (
                              <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full text-[9px] font-bold">Primary</span>
                            )}
                          </p>
                          <p className="text-xs text-textSecondary">Expires {method.exp}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!method.primary && (
                          <button
                            onClick={() => makePrimaryCard(method.id)}
                            className="text-textSecondary hover:text-white px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          onClick={() => deleteCard(method.id)}
                          className="text-textSecondary hover:text-danger p-2 rounded-lg transition-colors shrink-0"
                          title="Remove card"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {paymentMethods.length === 0 && (
                    <div className="text-center py-6 text-xs text-textSecondary bg-slate-850 rounded-xl border border-dashed border-slate-750">
                      No payment methods on file. Please add one to maintain services.
                    </div>
                  )}
                </div>
              </div>

              {/* Billing History */}
              <div className="bg-surface rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-800">
                  <h2 className="text-lg font-bold text-white">Billing History</h2>
                  <p className="text-xs text-textSecondary mt-1">Review and download receipts of invoices paid for your InvoiceFlow account subscription.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-textSecondary text-xs uppercase tracking-wider border-b border-slate-800 bg-slate-800/10">
                        <th className="px-6 py-4 font-medium">Receipt ID</th>
                        <th className="px-6 py-4 font-medium">Billing Date</th>
                        <th className="px-6 py-4 font-medium">Details</th>
                        <th className="px-6 py-4 font-medium">Amount</th>
                        <th className="px-6 py-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {mockInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-850/30 transition-colors">
                          <td className="px-6 py-4 font-mono font-medium text-white">{inv.id}</td>
                          <td className="px-6 py-4 text-textPrimary">{inv.date}</td>
                          <td className="px-6 py-4 text-textSecondary">{inv.plan}</td>
                          <td className="px-6 py-4 text-white font-semibold">{inv.amount}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDownloadInvoice(inv.id)}
                              className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1.5 font-medium text-xs"
                            >
                              <Download className="w-3.5 h-3.5" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* --- CONFIRMATION DIALOG MODALS (SIMULATED DANGER ACTIONS) --- */}

      {/* Deactivate Modal */}
      {showDeactivateModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-surface border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-amber-500 mb-4">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-bold text-white">Deactivate Account?</h3>
            </div>
            <p className="text-sm text-textSecondary mb-6 leading-relaxed">
              This will temporarily disable your invoicing abilities. Your profile, active invoices, and client dashboards will be hidden from public view. You can reactivate at any time by logging back in.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeactivateModal(false)}
                className="bg-transparent hover:bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeactivateModal(false);
                  triggerToast("Account deactivated (Simulating page redirect to logout).");
                }}
                className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Deactivate My Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-surface border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-danger mb-4">
              <Trash2 className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-bold text-white font-semibold">Delete Account Permanently?</h3>
            </div>
            <p className="text-sm text-textSecondary mb-6 leading-relaxed">
              Are you absolutely sure? This will delete all clients, invoice sheets, billing tokens, history, and integration keys. <strong>This action cannot be undone</strong> under any circumstances.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="bg-transparent hover:bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                No, Keep Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  triggerToast("Account deletion queued. Goodbye!");
                }}
                className="bg-danger hover:bg-danger/90 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
