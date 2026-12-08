//Imports Mongoose and the package used for user authentication
const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

//Defines the structure of a user account
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    }
});

// Adds username and password authentication to the user model
// Also handles password hashing and salting
userSchema.plugin(
    passportLocalMongoose.default || passportLocalMongoose
);

// Creates and exports the User model for database operations
module.exports = mongoose.model('User', userSchema);


