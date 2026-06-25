import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Plus, X } from 'lucide-react';

export default function CreateInvoice() {
  const { clients, addInvoice, invoices, closeCreateInvoice } = useStore();

  // Generate a mock ID
  const newId = `INV-0${invoices.length + 11}`;

  const [client, setClient] = useState('');
  const [issueDate, setIssueDate] = useState('24/10/2023');
  const [dueDate, setDueDate] = useState('23/11/2023');
  const [notes, setNotes] = useState('Payment is due within 30 days...');
  const [lineItems, setLineItems] = useState([
    { id: 1, description: 'Website Design', qty: 1, rate: 3500 },
    { id: 2, description: 'UI/UX Consultation', qty: 4, rate: 150 },
    { id: 3, description: 'Monthly Maintenance', qty: 1, rate: 250 },
  ]);

  const addLineItem = () => {
    setLineItems([...lineItems, { id: Date.now(), description: '', qty: 1, rate: 0 }]);
  };

  const removeLineItem = (id) => {
    setLineItems(lineItems.filter(item => item.id !== id));
  };

  const updateLineItem = (id, field, value) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        return { ...item, [field]: field === 'qty' || field === 'rate' ? Number(value) : value };
      }
      return item;
    }));
  };

  const subtotal = useMemo(() => {
    return lineItems.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  }, [lineItems]);

  const tax = subtotal * 0.10;
  const total = subtotal + tax;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSave = (status) => {
    if (!client) {
      alert("Please select a client.");
      return;
    }

    // Parse dueDate from DD/MM/YYYY to ISO format for the backend
    const parseDueDate = (dateStr) => {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        // Supports DD/MM/YYYY
        return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).toISOString().split('T')[0];
      }
      return dateStr;
    };

    const payload = {
      client_id: client,  // client state now holds the UUID
      due_date: parseDueDate(dueDate),
      status: status.toLowerCase(),
      tax_rate: 10,
      notes,
      currency: 'USD',
      items: lineItems.map(item => ({
        description: item.description,
        quantity: item.qty,
        rate: item.rate
      }))
    };

    addInvoice(payload);
    closeCreateInvoice();
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold text-white">New Invoice</h1>
          <span className="bg-primary/20 text-primary px-3 py-1 rounded-md text-sm font-semibold">{newId}</span>
        </div>
        <button onClick={closeCreateInvoice} className="text-textSecondary hover:text-white transition-colors bg-slate-800/50 p-2 rounded-full hover:bg-slate-700">
          <X className="w-5 h-5" />
        </button>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Form */}
        <div className="flex-1 bg-surface p-6 md:p-8 rounded-2xl border border-slate-800 shadow-lg">
          <div className="mb-8">
            <label className="block text-sm font-medium text-textSecondary mb-2">Client</label>
            <select
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 appearance-none"
            >
              <option value="" disabled>Select client...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-textSecondary mb-2">Issue Date</label>
              <div className="relative">
                <input
                  type="text"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-textSecondary mb-2">Due Date</label>
              <div className="relative">
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-white mb-4">Line Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left mb-4">
                <thead>
                  <tr className="text-textSecondary text-sm border-b border-slate-800/50">
                    <th className="pb-3 font-medium">Description</th>
                    <th className="pb-3 font-medium w-24">Qty</th>
                    <th className="pb-3 font-medium w-32">Rate</th>
                    <th className="pb-3 font-medium w-32">Amount</th>
                    <th className="pb-3 font-medium w-12 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                  {lineItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                          className="w-full bg-transparent text-white border-none focus:outline-none placeholder:text-slate-600 text-sm"
                          placeholder="Item description"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateLineItem(item.id, 'qty', e.target.value)}
                          className="w-full bg-transparent text-white border-none focus:outline-none text-sm"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center text-sm">
                          <span className="text-textSecondary mr-1">$</span>
                          <input
                            type="number"
                            value={item.rate}
                            onChange={(e) => updateLineItem(item.id, 'rate', e.target.value)}
                            className="w-full bg-transparent text-white border-none focus:outline-none"
                          />
                        </div>
                      </td>
                      <td className="py-3 text-white text-sm font-medium">
                        {formatCurrency(item.qty * item.rate)}
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => removeLineItem(item.id)}
                          className="text-danger hover:text-danger/80 transition-colors p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={addLineItem}
              className="text-primary hover:text-primary/80 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Line Item
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-textSecondary mb-2">Notes / Terms</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-textSecondary focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none text-sm"
            />
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="w-full lg:w-80">
          <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-lg sticky top-6">
            <h3 className="text-lg font-bold text-white mb-6">Summary</h3>
            
            <div className="space-y-4 mb-6 text-sm">
              <div className="flex justify-between text-textSecondary">
                <span>Subtotal</span>
                <span className="text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-textSecondary">
                <span>Tax (10%)</span>
                <span className="text-white">{formatCurrency(tax)}</span>
              </div>
              <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                <span className="text-white font-medium">Total</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => handleSave('Draft')}
                className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]"
              >
                Save Invoice
              </button>
              <button 
                onClick={closeCreateInvoice}
                className="w-full bg-transparent hover:bg-slate-800 border border-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
