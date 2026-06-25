const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/authMiddleware');
const { generateInvoicePDF } = require('../services/pdfGenerator');
const { sendInvoiceEmail } = require('../services/email');

// Apply authentication middleware to all invoice routes
router.use(authMiddleware);

// ==========================================
// PHASE 3: CORE CRUD ENDPOINTS
// ==========================================

// 1. GET all invoices for the logged-in user (includes client details)
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('invoices')
            .select(`
        *,
        clients (name, email)
      `)
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) return res.status(400).json({ error: error.message });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Server error fetching invoices.' });
    }
});

// 2. GET a single invoice by ID with its line items
router.get('/:id', async (req, res) => {
    try {
        // Fetch invoice details
        const { data: invoice, error: invError } = await supabase
            .from('invoices')
            .select(`*, clients (name, email, address, phone)`)
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .single();

        if (invError || !invoice) return res.status(404).json({ error: 'Invoice not found' });

        // Fetch line items for this specific invoice
        const { data: items, error: itemsError } = await supabase
            .from('invoice_items')
            .select('*')
            .eq('invoice_id', req.params.id);

        if (itemsError) return res.status(400).json({ error: itemsError.message });

        res.json({ ...invoice, items });
    } catch (err) {
        res.status(500).json({ error: 'Server error retrieving invoice data.' });
    }
});

// 3. POST create a new invoice along with its items
router.post('/', async (req, res) => {
    const { client_id, status, due_date, tax_rate, notes, currency, items } = req.body;

    if (!client_id || !due_date || !items || items.length === 0) {
        return res.status(400).json({ error: 'Missing required fields or invoice items' });
    }

    try {
        // Calculate subtotals and totals safely on the backend
        let subtotal = 0;
        const processedItems = items.map(item => {
            const itemAmount = Number(item.quantity) * Number(item.rate);
            subtotal += itemAmount;
            return {
                description: item.description,
                quantity: item.quantity,
                rate: item.rate,
                amount: itemAmount
            };
        });

        const rateOfTax = tax_rate ? Number(tax_rate) : 0;
        const tax_amount = subtotal * (rateOfTax / 100);
        const total = subtotal + tax_amount;

        // Generate sequential invoice number using custom trigger function from Phase 1
        const { data: invNumData, error: numError } = await supabase
            .rpc('generate_invoice_number', { uid: req.user.id });

        if (numError) return res.status(400).json({ error: numError.message });

        // Insert invoice header record
        const { data: invoice, error: invError } = await supabase
            .from('invoices')
            .insert([{
                user_id: req.user.id,
                client_id,
                invoice_number: invNumData,
                status: status || 'draft',
                due_date,
                tax_rate: rateOfTax,
                notes,
                currency: currency || 'USD',
                subtotal,
                tax_amount,
                total
            }])
            .select()
            .single();

        if (invError) return res.status(400).json({ error: invError.message });

        // Link invoice ID to each line item and insert them
        const itemsWithInvoiceId = processedItems.map(item => ({
            ...item,
            invoice_id: invoice.id
        }));

        const { error: itemsError } = await supabase
            .from('invoice_items')
            .insert(itemsWithInvoiceId);

        if (itemsError) return res.status(400).json({ error: itemsError.message });

        res.status(201).json({ ...invoice, items: itemsWithInvoiceId });
    } catch (err) {
        res.status(500).json({ error: 'Server error processing new invoice.' });
    }
});


// ==========================================
// PHASE 4: ACTION & UTILITY ENDPOINTS
// ==========================================

// 4. GET endpoint to generate and download raw PDF file
router.get('/:id/pdf', async (req, res) => {
    try {
        const { data: invoice, error: invError } = await supabase
            .from('invoices')
            .select(`*, clients (name, email)`)
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .single();

        if (invError || !invoice) return res.status(404).json({ error: 'Invoice not found' });

        const { data: items } = await supabase
            .from('invoice_items')
            .select('*')
            .eq('invoice_id', req.params.id);

        invoice.items = items;

        // Create raw PDF bytes in memory
        const pdfBuffer = await generateInvoicePDF(invoice);

        // Stream the binary PDF data to client response header
        res.contentType("application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=${invoice.invoice_number}.pdf`);
        res.send(pdfBuffer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. POST endpoint to trigger sending invoice email to client
router.post('/:id/send', async (req, res) => {
    try {
        const { data: invoice, error: invError } = await supabase
            .from('invoices')
            .select(`*, clients (name, email)`)
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .single();

        if (invError || !invoice) return res.status(404).json({ error: 'Invoice not found' });

        const { data: items } = await supabase
            .from('invoice_items')
            .select('*')
            .eq('invoice_id', req.params.id);

        invoice.items = items;

        // Generate modern layout PDF
        const pdfBuffer = await generateInvoicePDF(invoice);

        // Dispatch via Resend API Client
        await sendInvoiceEmail({
            clientEmail: invoice.clients.email,
            invoiceNumber: invoice.invoice_number,
            pdfBuffer
        });

        // Update state to 'sent' in database tracklogs
        await supabase
            .from('invoices')
            .update({ status: 'sent', sent_at: new Date().toISOString() })
            .eq('id', invoice.id);

        res.json({ message: 'Invoice successfully dispatched to client email' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. PATCH update invoice status or fields
router.patch('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('invoices')
            .update(req.body)
            .eq('id', req.params.id)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error) return res.status(400).json({ error: error.message });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Server error updating invoice.' });
    }
});

// 7. DELETE an invoice by ID
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('invoices')
            .delete()
            .eq('id', req.params.id)
            .eq('user_id', req.user.id);

        if (error) return res.status(400).json({ error: error.message });
        res.json({ message: 'Invoice deleted successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error deleting invoice.' });
    }
});

module.exports = router;