// server.js
const express = require('express');
const app = express();
const PORT = 3000;

// The required secret token for demonstration
const SECRET_TOKEN = 'mysecrettoken';

// --- 1. Custom Middleware: Request Logger ---
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    // Log the HTTP method, URL, and timestamp
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    
    // Pass control to the next middleware or route handler
    next();
};

// --- 2. Custom Middleware: Bearer Token Authenticator ---
const authenticateToken = (req, res, next) => {
    // 1. Get the Authorization header value
    const authHeader = req.headers.authorization;

    // 2. Check if the header exists and starts with 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // Halt the request and send 401 Unauthorized
        return res.status(401).json({ 
            error: 'Access Denied', 
            message: 'Bearer token is required in the Authorization header.' 
        });
    }

    // 3. Extract the token (e.g., skip "Bearer ")
    const token = authHeader.split(' ')[1];

    // 4. Validate the token
    if (token === SECRET_TOKEN) {
        // Token is correct: Attach user info (optional, but good practice)
        // In a real app, you would verify a JWT here
        req.user = { id: 101, role: 'admin' }; 
        next(); // Token is valid, proceed to the protected route
    } else {
        // Token is incorrect
        return res.status(403).json({ 
            error: 'Forbidden', 
            message: 'Invalid token provided.' 
        });
    }
};

// --- Global Application-Level Middleware ---
// Apply the logging middleware to ALL incoming requests
app.use(requestLogger);

// --- 3. Routes Definition ---

// Public Route (Accessible without authentication)
app.get('/api/public', (req, res) => {
    res.status(200).json({ 
        message: 'This is a public endpoint. Access granted.' 
    });
});

// Protected Route (Requires the correct Bearer token)
// The authenticateToken middleware runs BEFORE the route handler
app.get('/api/protected', authenticateToken, (req, res) => {
    // If the code reaches here, authentication has passed.
    res.status(200).json({ 
        message: 'Success! You accessed the protected data.',
        // Use the attached user info from the middleware
        userData: req.user 
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Secret Token is: ${SECRET_TOKEN}`);
});