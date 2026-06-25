import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

export default function Dashboard() {
  // Extract state along with backend syncing actions
  const {
    user,
    metrics,
    invoices,
    openCreateInvoice,
    syncUser,
    fetchInvoices,
    fetchClients,
    fetchStats
  } = useStore();

  // Load backend data as soon as the dashboard renders
  useEffect(() => {
    syncUser();
    fetchInvoices();
    fetchClients();
    fetchStats();
  }, []);

  const getStatusColor = (status) => {
    // Standardize text case to match backend data configurations
    switch (status?.toLowerCase()) {
      case 'paid': return 'text-secondary bg-secondary/10';
      case 'overdue': return 'text-danger bg-danger/10';
      case 'sent': return 'text-blue-400 bg-blue-400/10';
      case 'draft': return 'text-textSecondary bg-slate-700/50';
      default: return 'text-textSecondary bg-slate-700/50';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Good morning, {user.name ? user.name.split(' ')[0] : 'User'}
          </h1>
          <p className="text-textSecondary">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <button onClick={openCreateInvoice} className="bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]">
          <Plus className="w-5 h-5" />
          New Invoice
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-lg">
          <p className="text-textSecondary text-sm font-medium mb-4">Total Invoiced</p>
          <p className="text-3xl font-bold text-primary">{formatCurrency(metrics.totalInvoiced)}</p>
        </div>
        <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-lg">
          <p className="text-textSecondary text-sm font-medium mb-4">Total Paid</p>
          <p className="text-3xl font-bold text-secondary">{formatCurrency(metrics.totalPaid)}</p>
        </div>
        <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-lg">
          <p className="text-textSecondary text-sm font-medium mb-4">Outstanding</p>
          <p className="text-3xl font-bold text-yellow-500">{formatCurrency(metrics.outstanding)}</p>
        </div>
        <div className="bg-surface p-6 rounded-2xl border border-slate-800 shadow-lg">
          <p className="text-textSecondary text-sm font-medium mb-4">Invoice Volume</p>
          <p className="text-3xl font-bold text-danger">{metrics.overdueCount} Total</p>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Recent Invoices</h2>
          <Link to="/invoices" className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-textSecondary text-xs uppercase tracking-wider border-b border-slate-800/50">
                <th className="px-6 py-4 font-medium">Invoice #</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Due Date</th>
                <th className="px-6 py-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-textSecondary text-sm">
                    No recent invoices found. Create your first invoice to get started!
                  </td>
                </tr>
              ) : (
                invoices.slice(0, 5).map((invoice, index) => (
                  <tr key={invoice.id} className={clsx(
                    "hover:bg-slate-700/30 transition-colors",
                    index % 2 === 0 ? "bg-transparent" : "bg-white/[0.05]"
                  )}>
                    {/* Updated properties to map backend database columns */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                      {invoice.invoice_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-textPrimary">
                      {invoice.clients?.name || 'Unknown Client'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                      {formatCurrency(invoice.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-textSecondary">
                      {new Date(invoice.due_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={clsx(
                        'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium uppercase tracking-wider',
                        getStatusColor(invoice.status)
                      )}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}