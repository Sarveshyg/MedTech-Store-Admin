const express = require('express');
const bcryptjs = require('bcryptjs')
const crypto = require('crypto');

const router = express.Router()
const User = require('../../Models/User');
const { json } = require('body-parser');

//http://localhost:8080/api/auth/google-login
router.post('/google-login', async (req, res) => {
    try {
        const { email, name, googleId } = req.body;

        if (!email) {
            return res.json({ "msg": "Email is required", "sts": 0 });
        }

        let user = await User.findOne({ email });
        let isNewUser = false;

        if (!user) {
            // Create new user if not exists
            const password = crypto.randomBytes(16).toString('hex'); // Generate random password
            user = new User({
                name: name || "Google User",
                email: email,
                password: await bcryptjs.hash(password, 10),
                isVarified: false // Google users must be verified manually now
            });
            await user.save();
            isNewUser = true;
        }

        if (!user.isVarified) {
            const msg = isNewUser
                ? "Account created successfully. Please wait for verification."
                : "User is not verified yet ..";
            return res.json({ "msg": msg, "sts": 0 });
        }

        // Generate Token
        const jwt = require('jsonwebtoken');
        const Token = require('../../Models/Token');

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        await Token.deleteMany({ userId: user._id });

        await new Token({
            userId: user._id,
            token: token
        }).save();

        return res.json({ "msg": "Login successful ...", "sts": 1, "token": token });

    } catch (err) {
        res.json(`Error : ${err}`);
    }
});

//http://localhost:8080/api/auth/adduser
router.post('/adduser', async (req, res) => {
    try {
        if (!req.body.name || !req.body.email || !req.body.password) {
            return res.json({ "msg": "All fields are required", "sts": 0 });
        } else {
            const newUser = new User({
                name: req.body.name,
                email: req.body.email,
                password: await bcryptjs.hash(req.body.password, 10),
                isVarified: false
            })

            console.log(newUser);

            const email = req.body.email;
            const exist = await User.findOne({ email })
            if (!exist) {
                await newUser.save()
                res.json({ "msg": "User create successfully ...", "sts": 1 });
            } else {
                res.json({ "msg": "User with same email already exist ..", "sts": 0 });
            }
        }
    }
    catch (err) {
        res.json(`Error : ${err}`)
    }
})

//http://localhost:8080/api/auth/login
router.post('/login', async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;

        if (!email || !password) {
            return res.json({ "msg": "Email or password is missing", "sts": 0 });
        } else {
            const user = await User.findOne({ email });
            if (!user) {
                return res.json({ "msg": "User with this email does not exist", "sts": 0 });
            } else {
                if (await bcryptjs.compare(password, user.password)) {
                    if (!user.isVarified) {
                        return res.json({ "msg": "User is not verified yet ..", "sts": 0 });
                    }

                    // Generate Token
                    const jwt = require('jsonwebtoken');
                    const Token = require('../../Models/Token'); // Lazy load or move to top

                    const token = jwt.sign(
                        { id: user._id, email: user.email },
                        process.env.JWT_SECRET,
                        { expiresIn: "24h" }
                    );

                    // Store/Update Token in DB
                    // Remove existing check to allow multiple logins or strictly single session?
                    // User said "delete the jwt token from database and ... without jwt token the user can not navigate"
                    // Usually this implies one valid token per user or just tracking valid tokens.
                    // Let's strictly manage one token per user for simplicity as implied by "delete the jwt token".
                    await Token.deleteMany({ userId: user._id }); // Clear old sessions

                    await new Token({
                        userId: user._id,
                        token: token
                    }).save();

                    return res.json({ "msg": "Login successful ...", "sts": 1, "token": token });
                } else {
                    return res.json({ "msg": "Wrong password ..", "sts": 0 });
                }
            }
        }

    } catch (err) {
        res.json(`Error : ${err}`);
    }
});

//http://localhost:8080/api/auth/logout
router.post('/logout', async (req, res) => {
    try {
        const { token } = req.body;
        const Token = require('../../Models/Token');

        if (token) {
            await Token.deleteOne({ token: token });
        }
        res.json({ msg: "Logged out successfully", sts: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//http://localhost:8080/api/auth/unverified-users
router.get('/unverified-users', async (req, res) => {
    try {
        const users = await User.find({ isVarified: false }, { password: 0 }); // Exclude password
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//http://localhost:8080/api/auth/verify-user
router.post('/verify-user', async (req, res) => {
    try {
        const { userId } = req.body;
        await User.findByIdAndUpdate(userId, { isVarified: true });
        res.json({ msg: "User verified successfully", sts: 1 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router