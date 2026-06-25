const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/authMiddleware');

// Apply auth middleware
router.use(authMiddleware);

// GET aggregated stats for the user dashboard dashboard
router.get('/stats', async (req, res) => {
    try {
        const { data: invoices, error } = await supabase
            .from('invoices')
            .select('status, total')
            .eq('user_id', req.user.id);

        if (error) return res.status(400).json({ error: error.message });

        // Initialize tracking buckets
        let totalInvoiced = 0;
        let totalPaid = 0;
        let totalOutstanding = 0;

        invoices.forEach(inv => {
            const amount = Number(inv.total);
            totalInvoiced += amount;

            if (inv.status === 'paid') {
                totalPaid += amount;
            } else if (inv.status === 'sent' || inv.status === 'overdue') {
                totalOutstanding += amount;
            }
        });

        res.json({
            totalInvoiced,
            totalPaid,
            totalOutstanding,
            invoiceCount: invoices.length
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error compiling metrics.' });
    }
});

module.exports = router;