const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/authMiddleware');

// Apply auth middleware to all client routes
router.use(authMiddleware);

// 1. GET all clients for the logged-in user
router.get('/', async (req, res) => {
    const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', req.user.id)
        .order('name', { ascending: true });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

// 2. POST create a new client
router.post('/', async (req, res) => {
    const { name, email, address, phone } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and Email are required' });

    const { data, error } = await supabase
        .from('clients')
        .insert([{ user_id: req.user.id, name, email, address, phone }])
        .select()
        .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
});

// 3. PATCH update an existing client
router.patch('/:id', async (req, res) => {
    const { name, email, address, phone } = req.body;

    const { data, error } = await supabase
        .from('clients')
        .update({ name, email, address, phone })
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select()
        .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

// 4. DELETE a client
router.delete('/:id', async (req, res) => {
    const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', req.user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Client successfully deleted' });
});

module.exports = router;