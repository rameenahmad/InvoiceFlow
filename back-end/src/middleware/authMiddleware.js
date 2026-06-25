const supabase = require('../lib/supabase');

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        const token = authHeader.split(' ')[1];

        // Verify the JWT token with Supabase Auth
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({ error: 'Invalid or expired token.' });
        }

        // Attach the user object to the request so routes can use it
        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ error: 'Authentication server error.' });
    }
};

module.exports = authMiddleware;