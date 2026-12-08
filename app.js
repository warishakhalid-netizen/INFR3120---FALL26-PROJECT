// Loads environment variables from the .env file
require ('dotenv').config();

// Packages used for authentication and user sessions
let passport = require('passport');
let session = require('express-session');
let User = require('./models/user');

let LocalStrategy = require('passport-local').Strategy;
let flash = require('connect-flash');

// Packages used to set up the Express application
let createError = require('http-errors');
let express = require('express');
let path = require('path');
let cookieParser = require('cookie-parser');
let logger = require('morgan');

// Imports the routes for each part of the website
let indexRouter = require('./routes/index');
let usersRouter = require('./routes/users');
let reportsRouter = require('./routes/report');

let app = express();

// Connects the application to MongoDB Atlas
const mongoose = require('mongoose');
let DB = require('./config/db');
mongoose.connect(DB.URI);
let mongoDB = mongoose.connection;

// Displays whether the database connection was successful
mongoDB.on('error', console.error.bind(console, 'Connection Error'));
mongoDB.once('open', () => {
    console.log('Connected to MongoDB')
});

// Sets up EJS for our original server-side pages
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Handles incoming requests, form data and cookies
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Makes static files available to the website
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'node_modules')));

// Creates sessions to keep track of logged-in users
app.use(session({
    secret: process.env.SESSION_SECRET,
    saveUninitialized: false,
    resave: false
}));

// Allows temporary messages to be stored between requests
app.use(flash());

// Sets up Passport authentication and session handling
app.use(passport.initialize());
app.use(passport.session());

// Uses username and password authentication
passport.use(User.createStrategy());

// Saves and retrieves the user's identity from the session
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Makes the logged-in user's information available to EJS pages
app.use((req, res, next) => {
    res.locals.user = req.user || null;
    next();
});

// Connects each URL path to its corresponding router
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/reports', reportsRouter);

// Returns a 404 error if the requested page does not exist
app.use(function(req, res, next) {
    next(createError(404));
});

// Handles errors that occur while running the application
app.use(function(err, req, res, next) {

    // Only shows detailed errors during development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // Displays the error page
    res.status(err.status || 500);
    res.render('error',{title:'Error'});
});

// Exports the application so the server can start it
module.exports = app;