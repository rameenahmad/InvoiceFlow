import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { 
  Plus, Search, MoreVertical, Edit, Trash2, Mail, 
  FileText, Download, ArrowLeft, Check, X, AlertTriangle 
} from 'lucide-react';
import clsx from 'clsx';

const TABS = ['All', 'Draft', 'Sent', 'Paid', 'Overdue'];

export default function Invoices() {
  const invoices = useStore((state) => state.invoices);
  const clients = useStore((state) => state.clients);
  const openCreateInvoice = useStore((state) => state.openCreateInvoice);
  const updateStoreInvoice = useStore((state) => state.updateInvoice);
  const deleteStoreInvoice = useStore((state) => state.deleteInvoice);

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Toast notifications state
  const [toastMessage, setToastMessage] = useState(null);
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Preview, Edit, and Delete states
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);

  // Edit Form Fields State
  const [editClient, setEditClient] = useState('');
  const [editIssuedDate, setEditIssuedDate] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editLineItems, setEditLineItems] = useState([]);

  // Populate helper for default mock invoices that lack lineItems and notes
  const getFullInvoiceDetails = (invoice) => {
    if (!invoice) return null;
    return {
      notes: invoice.notes || 'Payment is due within 30 days. Thank you for your business!',
      lineItems: invoice.lineItems || [
        { id: 1, description: 'Consulting & Development Services', qty: 1, rate: invoice.amount }
      ],
      ...invoice
    };
  };

  // Handlers
  const handleViewClick = (invoice) => {
    setPreviewInvoice(getFullInvoiceDetails(invoice));
  };

  const handleEditClick = (invoice) => {
    const full = getFullInvoiceDetails(invoice);
    setEditingInvoice(full);
    setEditClient(full.client);
    setEditIssuedDate(full.issuedDate);
    setEditDueDate(full.dueDate);
    setEditNotes(full.notes);
    setEditLineItems(full.lineItems);
  };

  const handleDeleteClick = (invoice) => {
    setInvoiceToDelete(invoice);
  };

  const confirmDelete = () => {
    if (invoiceToDelete) {
      deleteStoreInvoice(invoiceToDelete.id);
      triggerToast(`Invoice ${invoiceToDelete.id} deleted successfully.`);
      setInvoiceToDelete(null);
      if (previewInvoice?.id === invoiceToDelete.id) {
        setPreviewInvoice(null);
      }
    }
  };

  // Line item editors
  const updateLineItem = (id, field, value) => {
    setEditLineItems(editLineItems.map(item => {
      if (item.id === id) {
        return { ...item, [field]: field === 'qty' || field === 'rate' ? Number(value) : value };
      }
      return item;
    }));
  };

  const addLineItem = () => {
    setEditLineItems([...editLineItems, { id: Date.now(), description: '', qty: 1, rate: 0 }]);
  };

  const removeLineItem = (id) => {
    setEditLineItems(editLineItems.filter(item => item.id !== id));
  };

  // Subtotal & Total calculations for edit view
  const editSubtotal = useMemo(() => {
    return editLineItems.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  }, [editLineItems]);
  const editTax = editSubtotal * 0.10;
  const editTotal = editSubtotal + editTax;

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editClient) {
      alert("Please select a client.");
      return;
    }
    const updated = {
      ...editingInvoice,
      client: editClient,
      issuedDate: editIssuedDate,
      dueDate: editDueDate,
      amount: editTotal,
      notes: editNotes,
      lineItems: editLineItems
    };
    updateStoreInvoice(updated);
    setEditingInvoice(null);
    triggerToast(`Invoice ${editingInvoice.id} updated successfully.`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'text-secondary bg-secondary/10';
      case 'Overdue': return 'text-danger bg-danger/10';
      case 'Sent': return 'text-blue-400 bg-blue-400/10';
      case 'Draft': return 'text-textSecondary bg-slate-700/50';
      default: return 'text-textSecondary bg-slate-700/50';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const filteredInvoices = invoices.map(invoice => ({
    ...invoice,
    // Normalize real backend fields to the field names the table expects
    id: invoice.id,
    displayId: invoice.invoice_number || invoice.id,
    client: invoice.clients?.name || invoice.client || '',
    issuedDate: invoice.created_at ? new Date(invoice.created_at).toLocaleDateString('en-GB') : (invoice.issuedDate || ''),
    dueDate: invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-GB') : (invoice.dueDate || ''),
    amount: invoice.total ?? invoice.amount ?? 0,
    status: invoice.status
      ? invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)
      : 'Draft',
  })).filter((invoice) => {
    const matchesTab = activeTab === 'All' || invoice.status === activeTab;
    const clientStr = invoice.client || '';
    const idStr = invoice.displayId || '';
    const matchesSearch = clientStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          idStr.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto pb-12 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 bg-slate-900 border border-primary/30 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center text-primary">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* ── VIEW 1: PREVIEW INVOICE DETAIL VIEW ── */}
      {previewInvoice && !editingInvoice && (
        <div className="bg-background animate-in fade-in slide-in-from-bottom-4 duration-300">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <button 
              onClick={() => setPreviewInvoice(null)}
              className="flex items-center gap-2 text-textSecondary hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Invoices
            </button>

            {/* Preview Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => triggerToast(`Invoice ${previewInvoice.id} sent to ${previewInvoice.client} via email.`)}
                className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg shadow-primary/10"
              >
                <Mail className="w-3.5 h-3.5" />
                Send Invoice Email
              </button>
              <button 
                onClick={() => triggerToast(`Generating PDF copy for ${previewInvoice.id}...`)}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <FileText className="w-3.5 h-3.5" />
                Generate PDF
              </button>
              <button 
                onClick={() => triggerToast(`Downloading PDF for invoice ${previewInvoice.id}...`)}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button 
                onClick={() => triggerToast(`PDF attachment emailed to client successfully.`)}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <Mail className="w-3.5 h-3.5" />
                Email PDF
              </button>
            </div>
          </header>

          {/* Printable Style Invoice Card */}
          <div className="bg-surface rounded-2xl border border-slate-800 p-6 md:p-12 shadow-xl max-w-4xl mx-auto">
            {/* Invoice Top Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-8 mb-8">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-white text-sm">IF</div>
                  <span className="text-lg font-bold text-white">InvoiceFlow</span>
                </div>
                <p className="text-xs text-textSecondary">alex@company.com</p>
                <p className="text-xs text-textSecondary">+1 (555) 234-5678</p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold text-white mb-2">INVOICE</h2>
                <span className="bg-slate-800 text-primary px-3 py-1 rounded text-xs font-semibold">{previewInvoice.id}</span>
                <div className="mt-4 text-xs text-textSecondary space-y-1">
                  <p>Issued: <span className="text-textPrimary">{previewInvoice.issuedDate}</span></p>
                  <p>Due: <span className="text-textPrimary">{previewInvoice.dueDate}</span></p>
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="mb-8">
              <h4 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Bill To</h4>
              <p className="text-sm font-bold text-white">{previewInvoice.client}</p>
              <p className="text-xs text-textSecondary">Client account dashboard ID: {previewInvoice.client.toLowerCase().replace(/\s/g, '-')}</p>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left mb-8 border-collapse">
              <thead>
                <tr className="text-textSecondary text-xs uppercase tracking-wider border-b border-slate-850">
                  <th className="pb-3 font-semibold">Description</th>
                  <th className="pb-3 font-semibold text-center w-16">Qty</th>
                  <th className="pb-3 font-semibold text-right w-24">Rate</th>
                  <th className="pb-3 font-semibold text-right w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50">
                {previewInvoice.lineItems.map((item, i) => (
                  <tr key={i}>
                    <td className="py-4 text-sm text-white font-medium">{item.description}</td>
                    <td className="py-4 text-sm text-textSecondary text-center">{item.qty}</td>
                    <td className="py-4 text-sm text-textSecondary text-right">{formatCurrency(item.rate)}</td>
                    <td className="py-4 text-sm text-white font-semibold text-right">{formatCurrency(item.qty * item.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Invoice Summary Totals */}
            <div className="border-t border-slate-800 pt-6 flex justify-end">
              <div className="w-64 space-y-3 text-sm">
                <div className="flex justify-between text-textSecondary">
                  <span>Subtotal</span>
                  <span className="text-white font-medium">
                    {formatCurrency(previewInvoice.lineItems.reduce((s, it) => s + (it.qty * it.rate), 0))}
                  </span>
                </div>
                <div className="flex justify-between text-textSecondary">
                  <span>Tax (10%)</span>
                  <span className="text-white font-medium">
                    {formatCurrency(previewInvoice.lineItems.reduce((s, it) => s + (it.qty * it.rate), 0) * 0.10)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-slate-850">
                  <span className="font-bold text-white">Total</span>
                  <span className="text-lg font-black text-primary">{formatCurrency(previewInvoice.amount)}</span>
                </div>
              </div>
            </div>

            {/* Invoice Notes */}
            <div className="mt-12 pt-6 border-t border-slate-800/60">
              <h4 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Notes</h4>
              <p className="text-xs text-textSecondary leading-relaxed">{previewInvoice.notes}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW 2: EDIT DRAFT INVOICE OVERLAY ── */}
      {editingInvoice && (
        <form onSubmit={handleSaveEdit} className="bg-background animate-in fade-in slide-in-from-bottom-4 duration-300">
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <button 
                type="button" 
                onClick={() => setEditingInvoice(null)} 
                className="text-textSecondary hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-white">Edit Draft Invoice</h1>
              <span className="bg-primary/20 text-primary px-2.5 py-0.5 rounded text-xs font-semibold">{editingInvoice.id}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setEditingInvoice(null)} 
              className="text-textSecondary hover:text-white transition-colors bg-slate-800 p-2 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 bg-surface p-6 md:p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
              
              {/* Client Selector */}
              <div>
                <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Client</label>
                <select
                  value={editClient}
                  onChange={(e) => setEditClient(e.target.value)}
                  className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-sm appearance-none"
                  required
                >
                  <option value="" disabled>Select client...</option>
                  {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Issue Date</label>
                  <input
                    type="text"
                    value={editIssuedDate}
                    onChange={(e) => setEditIssuedDate(e.target.value)}
                    className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Due Date</label>
                  <input
                    type="text"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-sm"
                    required
                  />
                </div>
              </div>

              {/* Line Items */}
              <div>
                <h3 className="text-sm font-bold text-white mb-4">Line Items</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left mb-4">
                    <thead>
                      <tr className="text-textSecondary text-xs uppercase tracking-wider border-b border-slate-800/60 pb-2">
                        <th className="pb-3 font-semibold">Description</th>
                        <th className="pb-3 font-semibold w-24">Qty</th>
                        <th className="pb-3 font-semibold w-32">Rate</th>
                        <th className="pb-3 font-semibold w-32 text-right">Amount</th>
                        <th className="pb-3 w-12 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/35">
                      {editLineItems.map((item, index) => (
                        <tr key={item.id || index}>
                          <td className="py-3 pr-4">
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                              className="w-full bg-transparent text-white border-none focus:outline-none text-sm placeholder:text-slate-650"
                              placeholder="Item description"
                              required
                            />
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              min="1"
                              value={item.qty}
                              onChange={(e) => updateLineItem(item.id, 'qty', e.target.value)}
                              className="w-full bg-transparent text-white border-none focus:outline-none text-sm"
                              required
                            />
                          </td>
                          <td className="py-3 pr-4">
                            <input
                              type="number"
                              min="0"
                              value={item.rate}
                              onChange={(e) => updateLineItem(item.id, 'rate', e.target.value)}
                              className="w-full bg-transparent text-white border-none focus:outline-none text-sm"
                              required
                            />
                          </td>
                          <td className="py-3 text-white text-sm font-semibold text-right">
                            {formatCurrency(item.qty * item.rate)}
                          </td>
                          <td className="py-3 text-center">
                            {editLineItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeLineItem(item.id)}
                                className="text-danger hover:text-danger/80 transition-colors p-1"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="text-primary hover:text-primary/95 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Line Item
                </button>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-2">Notes / Terms</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-background border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-sm resize-none"
                />
              </div>
            </div>

            {/* Summary Panel */}
            <div className="w-full lg:w-80">
              <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                <h3 className="text-sm font-bold text-white">Summary Preview</h3>
                <div className="space-y-4 text-xs">
                  <div className="flex justify-between text-textSecondary">
                    <span>Subtotal</span>
                    <span className="text-white font-medium">{formatCurrency(editSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-textSecondary">
                    <span>Tax (10%)</span>
                    <span className="text-white font-medium">{formatCurrency(editTax)}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-850 flex justify-between items-center">
                    <span className="text-white font-semibold">Total</span>
                    <span className="text-xl font-bold text-primary">{formatCurrency(editTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-white py-2.5 rounded-lg text-xs font-semibold transition-colors shadow-lg shadow-primary/10"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingInvoice(null)}
                    className="w-full bg-transparent hover:bg-slate-800 border border-slate-700 text-white py-2.5 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ── VIEW 3: MAIN LIST VIEW ── */}
      {!previewInvoice && !editingInvoice && (
        <div className="animate-in fade-in duration-200">
          <header className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Invoices</h1>
              <p className="text-textSecondary">Manage and track all your invoices</p>
            </div>
            <button onClick={openCreateInvoice} className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]">
              <Plus className="w-5 h-5" />
              New Invoice
            </button>
          </header>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex space-x-6 border-b border-slate-800/50 flex-1 overflow-x-auto scrollbar-none">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={clsx(
                    'pb-3 text-sm font-medium transition-colors relative whitespace-nowrap',
                    activeTab === tab
                      ? 'text-primary'
                      : 'text-textSecondary hover:text-white'
                  )}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />
                  )}
                </button>
              ))}
            </div>
            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-surface border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 w-full md:w-64 transition-all"
              />
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-textSecondary text-xs uppercase tracking-wider border-b border-slate-800/50">
                    <th className="px-6 py-4 font-medium">Invoice #</th>
                    <th className="px-6 py-4 font-medium">Client</th>
                    <th className="px-6 py-4 font-medium">Issued</th>
                    <th className="px-6 py-4 font-medium">Due Date</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredInvoices.map((invoice, index) => (
                    <tr 
                      key={invoice.id} 
                      className={clsx(
                        "hover:bg-slate-750/30 transition-colors group/row",
                        index % 2 === 0 ? "bg-transparent" : "bg-white/[0.03]"
                      )}
                    >
                      {/* Clicking Draft invoice id or client makes it editable */}
                      <td 
                        onClick={() => invoice.status === 'Draft' ? handleEditClick(invoice) : handleViewClick(invoice)}
                        className={clsx(
                          "px-6 py-4 whitespace-nowrap text-sm font-semibold cursor-pointer transition-colors",
                          invoice.status === 'Draft' ? "text-amber-500 hover:text-amber-400" : "text-primary hover:text-primary/80"
                        )}
                        title={invoice.status === 'Draft' ? "Click to Edit Draft" : "Click to View Details"}
                      >
                        {invoice.displayId}
                      </td>
                      <td 
                        onClick={() => invoice.status === 'Draft' ? handleEditClick(invoice) : handleViewClick(invoice)}
                        className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white cursor-pointer"
                      >
                        {invoice.client}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-textSecondary">{invoice.issuedDate}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-textSecondary">{invoice.dueDate}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white">{formatCurrency(invoice.amount)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={clsx(
                          'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold',
                          getStatusColor(invoice.status)
                        )}>
                          {invoice.status}
                        </span>
                      </td>
                      
                      {/* Actions cell */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2.5">
                          <button 
                            onClick={() => handleViewClick(invoice)}
                            className="text-xs text-textSecondary hover:text-white transition-colors bg-slate-800/40 px-2.5 py-1.5 rounded-lg"
                          >
                            View
                          </button>
                          
                          {invoice.status !== 'Paid' && (
                            <button 
                              onClick={() => {
                                updateStoreInvoice({ ...invoice, status: 'Paid' });
                                triggerToast(`Invoice ${invoice.displayId} marked as Paid.`);
                              }}
                              className="text-xs text-secondary hover:bg-secondary/10 px-2.5 py-1.5 rounded-lg transition-colors border border-secondary/15"
                            >
                              Mark Paid
                            </button>
                          )}
                          
                          {/* Hover Dropdown Menu Trigger */}
                          <div className="relative group/menu">
                            <button className="text-textSecondary hover:text-white transition-colors p-1.5 rounded-lg bg-slate-800/40">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {/* Hover dropdown list with padding-top bridge to prevent vanishing */}
                            <div className="absolute right-0 top-full pt-1.5 hidden group-hover/menu:block z-30 text-left animate-in fade-in duration-150">
                              <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 w-32">
                                {invoice.status === 'Draft' ? (
                                  <button 
                                    onClick={() => handleEditClick(invoice)}
                                    className="w-full px-3.5 py-2 text-xs text-textPrimary hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2"
                                  >
                                    <Edit className="w-3.5 h-3.5 text-amber-500" />
                                    Edit Draft
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => handleEditClick(invoice)}
                                    className="w-full px-3.5 py-2 text-xs text-textPrimary hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2"
                                  >
                                    <Edit className="w-3.5 h-3.5 text-primary" />
                                    Edit
                                  </button>
                                )}
                                <button 
                                  onClick={() => handleDeleteClick(invoice)}
                                  className="w-full px-3.5 py-2 text-xs text-danger hover:bg-red-950/20 transition-colors flex items-center gap-2 border-t border-slate-850"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredInvoices.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-textSecondary">
                        No invoices found matching current criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW 4: DELETE WARNING MODAL ── */}
      {invoiceToDelete && (
        <div className="fixed inset-0 bg-background/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-surface border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-danger mb-4">
              <div className="w-10 h-10 bg-danger/10 rounded-full flex items-center justify-center text-danger shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Delete Invoice?</h3>
            </div>
            <p className="text-sm text-textSecondary mb-6 leading-relaxed">
              <strong className="text-white">Reminder:</strong> Deleting invoice <span className="text-primary font-semibold">{invoiceToDelete.id}</span> is permanent and cannot be undone. This record will be permanently deleted from your sales reports.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                className="bg-transparent hover:bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="bg-danger hover:bg-danger/90 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
