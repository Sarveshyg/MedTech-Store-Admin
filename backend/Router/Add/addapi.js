const express = require("express");
const router = express.Router();
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* ================= MEDICINE ================= */
const Medicine = require("../../Models/Medicine");

const usedFourCharCodes = new Set();
const usedSixCharCodes = new Set();

function generateUniqueSixCharCode() {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*";
    let code;
    do {
        code = "";
        for (let i = 0; i < 6; i++) {
            code += chars[Math.floor(Math.random() * chars.length)];
        }
    } while (usedSixCharCodes.has(code));
    usedSixCharCodes.add(code);
    return code;
}

function generateUniqueFourCharCode() {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%";
    let code;
    do {
        code = "";
        for (let i = 0; i < 4; i++) {
            code += chars[Math.floor(Math.random() * chars.length)];
        }
    } while (usedFourCharCodes.has(code));
    usedFourCharCodes.add(code);
    return code;
}

/* ---------- ADD MEDICINE ---------- */
router.post("/med", async (req, res) => {
    try {
        const {
            medicine_name,
            brand_name,
            batch_number,
            expiry_date,
            type,
        } = req.body;

        const quantity = Number(req.body.quantity || 0);
        const number_of_Strips = Number(req.body.number_of_Strips || 0);
        const pills_per_Strip = Number(req.body.pills_per_Strip || 0);

        let created = 0;

        if (type === "single" && quantity > 0) {
            for (let i = 0; i < quantity; i++) {
                await Medicine.create({
                    medicine_name,
                    brand_name,
                    batch_number,
                    expiry_date,
                    type: "single",
                    textCode: generateUniqueSixCharCode(),
                    subTextCodes: [],
                });
                created++;
            }
        } else if (
            type === "strip" &&
            number_of_Strips > 0 &&
            pills_per_Strip > 0
        ) {
            for (let s = 0; s < number_of_Strips; s++) {
                const pills = [];
                for (let p = 0; p < pills_per_Strip; p++) {
                    pills.push({
                        code: generateUniqueFourCharCode(),
                        status: "active",
                    });
                }

                await Medicine.create({
                    medicine_name,
                    brand_name,
                    batch_number,
                    expiry_date,
                    type: "strip",
                    textCode: generateUniqueSixCharCode(),
                    subTextCodes: pills,
                });
                created++;
            }
        } else {
            return res.status(400).json({ msg: "Invalid input", sts: 0 });
        }

        res.status(201).json({
            msg: "Medicine added successfully",
            totalCreated: created,
            sts: 1,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ---------- GET MEDICINES ---------- */
router.get("/all", async (req, res) => {
    const meds = await Medicine.find(
        {},
        {
            textCode: 1,
            subTextCodes: 1,
            type: 1,
            createdAt: 1,
            batch_number: 1,
            medicine_name: 1,
            brand_name: 1
        }
    ).sort({ createdAt: -1 });

    res.json(meds);
});

/* ================= MEDICAL SHOP ================= */
const MedicalShop = require("../../Models/MedicalShop");

/* ---------- ADD SHOP ---------- */
/* ---------- ADD SHOP ---------- */
router.post("/addshop", async (req, res) => {
    try {
        const {
            shopName,
            ownerName,
            mobile,
            address,
            openingTime,
            closingTime,
            openDays,
            latitude,
            longitude,
            email
        } = req.body;

        // Check if shop exists
        const existingShop = await MedicalShop.findOne({
            $or: [{ email: email }, { mobile: mobile }]
        });

        if (existingShop) {
            return res.status(400).json({ msg: "Shop with this email or mobile already exists", sts: 0 });
        }

        const hashedPassword = await bcryptjs.hash(mobile, 10);

        const shop = await MedicalShop.create({
            shopName,
            ownerName,
            mobile,
            email,
            password: hashedPassword,
            address,
            openingTime,
            closingTime,
            openDays,
            location: {
                latitude: Number(latitude),
                longitude: Number(longitude),
            },
        });

        const token = jwt.sign(
            { id: shop.shopId, email: shop.email, role: 'medical_shop' },
            process.env.JWT_SECRET, // Using a hardcoded key for now as per likely existing pattern, or I should check .env usage properly. The User auth used no env key? Wait, authapi didn't use JWT in the snippet I saw? 
            // Checking authapi.js (Step 33): It didn't have JWT generation in /login!
            // The user requested: "add the jwt token when the user is sucessfully login". 
            // So for this shop part I MUST add it. 
            { expiresIn: "1d" }
        );

        res.status(201).json({
            msg: "Medical shop registered",
            shopId: shop.shopId,
            token: token,
            sts: 1,
        });
    } catch (err) {
        res.status(500).json({ error: err.message, sts: 0 });
    }
});

/* ---------- LOGIN SHOP ---------- */
router.post("/loginshop", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ msg: "Email and password are required", sts: 0 });
        }

        const shop = await MedicalShop.findOne({ email });
        if (!shop) {
            return res.json({ msg: "Medical Shop not found", sts: 0 });
        }

        const isMatch = await bcryptjs.compare(password, shop.password);
        if (!isMatch) {
            return res.json({ msg: "Invalid credentials", sts: 0 });
        }

        const token = jwt.sign(
            { id: shop.shopId, email: shop.email, role: 'medical_shop' },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            msg: "Login successful",
            token: token,
            sts: 1
        });

    } catch (err) {
        res.status(500).json({ error: err.message, sts: 0 });
    }
});

/* ---------- GET ALL SHOPS ---------- */
router.get("/allshops", async (req, res) => {
    const shops = await MedicalShop.find({}).sort({
        createdAt: -1,
    });
    res.json({ data: shops, sts: 1 });
});

/* ---------- GET SHOP BY ID ---------- */
router.get("/shop/:shopId", async (req, res) => {
    const shop = await MedicalShop.findOne({
        shopId: req.params.shopId,
    });
    if (!shop) {
        return res.status(404).json({ msg: "Shop not found", sts: 0 });
    }
    res.json({ data: shop, sts: 1 });
});

module.exports = router;
