import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Edit2, Trash2, Phone, Mail, MapPin, FileText, X, DollarSign } from 'lucide-react';
import EditClient from './EditClient';
import clsx from 'clsx';

const AVATAR_COLORS = [
  'bg-violet-500/20 text-violet-400',
  'bg-blue-500/20 text-blue-400',
  'bg-emerald-500/20 text-emerald-400',
  'bg-amber-500/20 text-amber-400',
  'bg-rose-500/20 text-rose-400',
  'bg-cyan-500/20 text-cyan-400',
  'bg-orange-500/20 text-orange-400',
  'bg-pink-500/20 text-pink-400',
];

const getColor = (client, index) => client.colorClass || AVATAR_COLORS[index % AVATAR_COLORS.length];

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);

export default function Clients() {
  const { clients, openCreateClient } = useStore();
  const openCreateInvoice = useStore(s => s.openCreateInvoice);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [editClient, setEditClient] = useState(null);

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const clientToDelete = clients.find(c => c.id === deleteTargetId);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Clients</h1>
          <p className="text-textSecondary">Manage your client directory</p>
        </div>
        <button
          onClick={openCreateClient}
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]"
        >
          <Plus className="w-5 h-5" />
          Add Client
        </button>
      </header>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search clients..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
        />
      </div>

      {/* 3-column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredClients.map((client, index) => (
          <div
            key={client.id}
            onClick={() => setSelectedClient(client)}
            className={clsx(
              'group bg-surface rounded-2xl border border-slate-800 p-6 shadow-lg cursor-pointer',
              'hover:border-primary/40 hover:shadow-[0_0_25px_rgba(139,92,246,0.12)] hover:-translate-y-1',
              'transition-all duration-200',
              deleteTargetId === client.id ? 'opacity-30 pointer-events-none' : ''
            )}
          >
            {/* Avatar + Name */}
            <div className="flex items-center gap-4 mb-5">
              <div className={clsx(
                'w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-transform duration-200 group-hover:scale-110',
                getColor(client, index)
              )}>
                {client.initials}
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-white text-base truncate group-hover:text-primary transition-colors duration-200">{client.name}</h3>
                <p className="text-textSecondary text-sm truncate">{client.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="space-y-2 mb-5">
              <div className="flex items-center gap-2 text-sm text-textSecondary">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{client.phone}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-textSecondary">Total Invoiced</span>
                <span className="text-white font-semibold">{formatCurrency(client.totalInvoiced)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-textSecondary">Invoices</span>
                <span className="text-primary font-semibold">{client.invoicesCount}</span>
              </div>
            </div>

            {/* Divider + Actions */}
            <div className="border-t border-slate-800/70 pt-4 flex gap-3">
              <button
                onClick={(e) => { e.stopPropagation(); setEditClient(client); }}
                className="flex-1 flex items-center justify-center gap-1.5 text-primary hover:bg-primary/10 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setDeleteTargetId(client.id); }}
                className="flex-1 flex items-center justify-center gap-1.5 text-danger hover:bg-danger/10 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}

        {filteredClients.length === 0 && (
          <div className="col-span-3 text-center py-16 text-textSecondary">
            No clients found.
          </div>
        )}
      </div>

      {/* ── Client Detail Drawer ── */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setSelectedClient(null)}
          />
          {/* Panel */}
          <div className="relative w-full max-w-sm h-full bg-surface border-l border-slate-800 shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-300">
            {/* Panel Header */}
            <div className="p-6 border-b border-slate-800 flex items-start justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className={clsx(
                  'w-14 h-14 rounded-full flex items-center justify-center text-base font-bold shrink-0',
                  getColor(selectedClient, clients.findIndex(c => c.id === selectedClient.id))
                )}>
                  {selectedClient.initials}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedClient.name}</h2>
                  <p className="text-textSecondary text-sm">{selectedClient.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="text-textSecondary hover:text-white transition-colors bg-slate-800/50 p-2 rounded-full hover:bg-slate-700 shrink-0 ml-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Panel Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* Contact Info */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-textSecondary mb-3">Contact Information</p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-textSecondary shrink-0 mt-0.5" />
                    <span className="text-sm text-white">{selectedClient.email}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-textSecondary shrink-0 mt-0.5" />
                    <span className="text-sm text-white">{selectedClient.phone}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-textSecondary shrink-0 mt-0.5" />
                    <span className="text-sm text-white">{selectedClient.address}</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-slate-800" />

              {/* Stats */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-textSecondary mb-3">Billing Summary</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-background rounded-xl p-4 border border-slate-800">
                    <p className="text-xs text-textSecondary mb-1">Total Invoiced</p>
                    <p className="text-xl font-bold text-primary">{formatCurrency(selectedClient.totalInvoiced)}</p>
                  </div>
                  <div className="bg-background rounded-xl p-4 border border-slate-800">
                    <p className="text-xs text-textSecondary mb-1">Invoices</p>
                    <p className="text-xl font-bold text-white">{selectedClient.invoicesCount}</p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-slate-800" />

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => { setSelectedClient(null); openCreateInvoice(); }}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white py-2.5 rounded-lg font-medium transition-colors text-sm shadow-[0_0_15px_rgba(139,92,246,0.2)]"
                >
                  <FileText className="w-4 h-4" />
                  Create Invoice
                </button>
                <button
                  onClick={() => { setSelectedClient(null); setEditClient(selectedClient); }}
                  className="w-full flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-800 text-white py-2.5 rounded-lg font-medium transition-colors text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setDeleteTargetId(null)}
          />
          <div className="relative bg-surface border border-slate-700 rounded-2xl p-8 w-full max-w-sm mx-4 shadow-2xl flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-danger/10 rounded-full flex items-center justify-center mb-4">
              <Trash2 className="w-7 h-7 text-danger" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Delete {clientToDelete?.name}?</h3>
            <p className="text-textSecondary text-sm mb-8">This cannot be undone.</p>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  useStore.setState(state => ({
                    clients: state.clients.filter(c => c.id !== deleteTargetId)
                  }));
                  setDeleteTargetId(null);
                }}
                className="flex-1 bg-danger hover:bg-danger/90 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Client Drawer ── */}
      {editClient && (
        <EditClient client={editClient} onClose={() => setEditClient(null)} />
      )}
    </div>
  );
}
