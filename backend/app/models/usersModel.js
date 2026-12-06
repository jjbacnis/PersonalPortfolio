const mongoose = require('mongoose');
const Schema = mongoose.Schema;
let crypto = require('crypto');

const UserSchema = new Schema({
    firstName: String,
    lastName: String,
    email: {
        type: String,
        unique: true,
        required: 'Email is required',
        trim: true,
        match: [/.+\@.+\..+/, "Please fill a valid e-mail address"]
    },
    hashed_password: {
        type: String,
        required: 'Password is required',
    },
    salt: {
        type: String
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        immutable: true
    },
    created: {
        type: Date,
        default: Date.now,
        immutable: true
    },
    updated: {
        type: Date,
        default: Date.now
    },
    admin: {
        type: Boolean,
        default: false
    }
},
    {
        collection: "users"
    }
);

UserSchema.virtual('fullName')
    .get(function () {
        return this.firstName + ' ' + this.lastName;
    })
    .set(function (fullName) {
        let splitName = fullName.split(' ');
        this.firstName = splitName[0] || '';
        this.lastName = splitName[1] || '';
    });


UserSchema.virtual('password')
    .set(function (password) {
        if (typeof password !== 'string' || password.length < 6) {
            throw new Error('Password must be at least 6 characters.')
        }
        else {
            this.salt = crypto.randomBytes(16).toString('hex');
            this.hashed_password = this.hashPassword(password);
        }
    });

UserSchema.methods.hashPassword = function (password) {
    return crypto.pbkdf2Sync(password, this.salt, 310000, 64, 'sha512').toString('base64');
}

UserSchema.methods.authenticate = function (password) {
    if (typeof password !== 'string' || !this.salt || !this.hashed_password) {
        return false;
    }

    const storedHash = Buffer.from(this.hashed_password, 'base64');
    const suppliedHash = Buffer.from(this.hashPassword(password), 'base64');
    return storedHash.length === suppliedHash.length && crypto.timingSafeEqual(storedHash, suppliedHash);
}


// Ensure virtual fields are serialised.
UserSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete ret._id;
        delete ret.hashed_password;
        delete ret.salt;
    }
});

module.exports = mongoose.model('User', UserSchema);