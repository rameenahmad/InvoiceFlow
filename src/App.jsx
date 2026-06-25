import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './supabase';
import { useStore } from './store/useStore';

import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import Clients from './pages/Clients';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Settings from './pages/Settings';

function App() {
  const syncUser = useStore((state) => state.syncUser);
  const fetchInvoices = useStore((state) => state.fetchInvoices);
  const fetchClients = useStore((state) => state.fetchClients);
  const fetchStats = useStore((state) => state.fetchStats);

  useEffect(() => {
    // 1. Check current session status immediately on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        syncUser();
        fetchInvoices();
        fetchClients();
        fetchStats();
      }
    });

    // 2. Listen dynamically to sign-ins, sign-outs, and profile changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        syncUser();
        fetchInvoices();
        fetchClients();
        fetchStats();
      } else if (event === 'SIGNED_OUT') {
        // Clear global data if logged out
        useStore.setState({ invoices: [], clients: [] });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="clients" element={<Clients />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;