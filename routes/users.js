// Imports the packages and user model needed for authentication
const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/user');

// Handles new account registration
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                error: 'All fields are required.'
            });
        }

        // Makes sure the password is at least 8 characters
        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters.'
            });
        }

        // Creates a new account and securely hashes the password
        await User.register(
            new User({ username: username.trim(), email: email.trim().toLowerCase() }),
            password
        );

        // Confirms that the account was created
        res.status(201).json({
            message: 'Registration successful.'
        });
    } catch (err) {
        // Handles failed registration, including duplicate accounts
        res.status(400).json({
            error: 'Registration failed. Username or email may already exist.'
        });
    }
});

// Handles user login using Passport Local
router.post('/login', (req, res, next) => {
    // Checks the username and password
    passport.authenticate('local', (err, user) => {
        if (err) return next(err);
        // Rejects incorrect login credentials
        if (!user) {
            return res.status(401).json({
                error: 'Invalid username or password.'
            });
        }

        // Logs the user in and creates their session
        req.logIn(user, (err) => {
            if (err) return next(err);

            res.json({
                message: 'Login successful.',
                username: user.username
            });
        });
    })(req, res, next);
});

// Handles user logout
router.post('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);

        // Removes the user's session from the server
        req.session.destroy((err) => {
            if (err) return next(err);

            // Removes the session cookie from the browser
            res.clearCookie('connect.sid');
            res.json({ message: 'Logged out successfully.' });
        });
    });
});

// Tells Angular whether the user is currently logged in
router.get('/status', (req, res) => {
    res.json({
        authenticated: req.isAuthenticated(),
        username: req.user?.username || null
    });
});
// Makes these routes available in app.js
module.exports = router;

