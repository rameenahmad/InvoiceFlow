import { create } from 'zustand';
import { supabase } from '../supabase'; // Points directly to your new frontend src/supabase.js file

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const useStore = create((set, get) => ({
  // ==========================================
  // LIVE BACKEND DATA STATE
  // ==========================================
  invoices: [],
  clients: [],
  metrics: {
    totalInvoiced: 0,
    totalPaid: 0,
    outstanding: 0,
    overdueCount: 0
  },
  loading: false,
  error: null,

  // ==========================================
  // LOCAL UI STATES & PROFILE STATE BUCKET
  // ==========================================
  user: {
    name: 'Alex Johnson',
    email: 'alex@company.com',
    initials: 'AJ',
    username: 'alexjohnson',
    bio: 'Product Designer & Finance enthusiast. Helping build the future of invoicing.',
    phone: '+1 (555) 234-5678',
    secondaryEmail: 'alex.backup@gmail.com'
  },
  isCreateInvoiceOpen: false,
  openCreateInvoice: () => set({ isCreateInvoiceOpen: true }),
  closeCreateInvoice: () => set({ isCreateInvoiceOpen: false }),
  isCreateClientOpen: false,
  openCreateClient: () => set({ isCreateClientOpen: true }),
  closeCreateClient: () => set({ isCreateClientOpen: false }),

  // Helper function to extract Auth tokens securely
  getAuthToken: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  },

  // ==========================================
  // SYNC AUTHENTICATED USER DATA FROM SUPABASE
  // ==========================================
  syncUser: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { user } = session;

        // Try to extract a name from metadata, otherwise fallback to email username prefix
        const fullName = user.user_metadata?.full_name || user.email.split('@')[0];
        const initials = fullName
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        set({
          user: {
            name: fullName,
            email: user.email,
            initials: initials,
            username: user.user_metadata?.username || user.email.split('@')[0],
            bio: 'Welcome to your InvoiceFlow dashboard!',
            phone: user.phone || 'No phone listed',
            secondaryEmail: ''
          }
        });
      }
    } catch (err) {
      console.error("Failed to sync auth user profile session:", err);
    }
  },

  // ==========================================
  // LIVE BACKEND METRICS ACTIONS
  // ==========================================
  fetchStats: async () => {
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/dashboard/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch stats');

      // Map API payload properties directly into front-end metric structure
      set({
        metrics: {
          totalInvoiced: data.totalInvoiced,
          totalPaid: data.totalPaid,
          outstanding: data.totalOutstanding,
          overdueCount: data.invoiceCount
        }
      });
    } catch (err) {
      console.error("Metrics sync failure:", err);
    }
  },

  // ==========================================
  // LIVE BACKEND CLIENT ACTIONS
  // ==========================================
  fetchClients: async () => {
    set({ loading: true, error: null });
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/clients`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch clients');
      set({ clients: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addClient: async (clientData) => {
    set({ loading: true, error: null });
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/clients`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(clientData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add client');

      set((state) => ({ clients: [...state.clients, data], loading: false }));
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // ==========================================
  // LIVE BACKEND INVOICE ACTIONS
  // ==========================================
  fetchInvoices: async () => {
    set({ loading: true, error: null });
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/invoices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch invoices');
      set({ invoices: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addInvoice: async (invoiceData) => {
    set({ loading: true, error: null });
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/invoices`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invoiceData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create invoice');

      set((state) => ({ invoices: [data, ...state.invoices], loading: false }));
      get().fetchStats(); // Update dashboard totals right away
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  updateInvoice: async (invoiceData) => {
    try {
      const token = await get().getAuthToken();
      const { id, ...fields } = invoiceData;
      const response = await fetch(`${API_URL}/api/invoices/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(fields)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update invoice');

      set((state) => ({
        invoices: state.invoices.map((inv) => inv.id === id ? { ...inv, ...data } : inv)
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  deleteInvoice: async (invoiceId) => {
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/invoices/${invoiceId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete invoice');
      }

      set((state) => ({
        invoices: state.invoices.filter((inv) => inv.id !== invoiceId)
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  downloadInvoicePDF: async (invoiceId, invoiceNumber) => {
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/invoices/${invoiceId}/pdf`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to download PDF structure.');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(`PDF System Error: ${err.message}`);
    }
  },

  sendInvoiceEmail: async (invoiceId) => {
    set({ loading: true });
    try {
      const token = await get().getAuthToken();
      const response = await fetch(`${API_URL}/api/invoices/${invoiceId}/send`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Email error.');

      alert("Success! The invoice PDF was dispatched.");
      get().fetchInvoices(); // Refresh the data list to catch 'sent' status badges
      set({ loading: false });
    } catch (err) {
      alert(`Email Failed: ${err.message}`);
      set({ loading: false });
    }
  },

  // ==========================================
  // PROFILE MUTATIONS (Kept from original config)
  // ==========================================
  updateUser: (updatedFields) => set((state) => {
    const name = updatedFields.name || state.user.name;
    const initials = name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      : state.user.initials;
    return {
      user: {
        ...state.user,
        ...updatedFields,
        initials
      }
    };
  })
}));