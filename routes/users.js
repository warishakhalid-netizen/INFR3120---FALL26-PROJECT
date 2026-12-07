const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/user');

router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                error: 'All fields are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters.'
            });
        }

        await User.register(
            new User({ username: username.trim(), email: email.trim().toLowerCase() }),
            password
        );

        res.status(201).json({
            message: 'Registration successful.'
        });
    } catch (err) {
        res.status(400).json({
            error: 'Registration failed. Username or email may already exist.'
        });
    }
});

router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user) => {
        if (err) return next(err);

        if (!user) {
            return res.status(401).json({
                error: 'Invalid username or password.'
            });
        }

        req.logIn(user, (err) => {
            if (err) return next(err);

            res.json({
                message: 'Login successful.',
                username: user.username
            });
        });
    })(req, res, next);
});

router.post('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);

        req.session.destroy((err) => {
            if (err) return next(err);

            res.clearCookie('connect.sid');
            res.json({ message: 'Logged out successfully.' });
        });
    });
});

router.get('/status', (req, res) => {
    res.json({
        authenticated: req.isAuthenticated(),
        username: req.user?.username || null
    });
});

module.exports = router;

