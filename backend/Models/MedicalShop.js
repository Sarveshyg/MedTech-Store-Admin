const mongoose = require("mongoose");

/* ================= SHOP ID GENERATOR ================= */
function generateShopId() {
    return (
        "SHOP-" +
        Math.random().toString(36).substring(2, 6).toUpperCase() +
        Math.floor(100 + Math.random() * 900)
    );
}

const MedicalShopSchema = new mongoose.Schema(
    {
        shopId: {
            type: String,
            unique: true,
            index: true,
            default: generateShopId, // ✅ auto-generated
        },

        shopName: {
            type: String,
            required: true,
            trim: true,
        },

        ownerName: {
            type: String,
            required: true,
            trim: true,
        },

        mobile: {
            type: String,
            required: true,
            trim: true,
        },
        
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        address: {
            type: String,
            required: true,
            trim: true,
        },

        openingTime: {
            type: String,
            required: true,
        },

        closingTime: {
            type: String,
            required: true,
        },

        openDays: {
            type: [String],
            required: true,
            enum: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
            ],
        },

        location: {
            latitude: {
                type: Number,
                required: true,
                min: -90,
                max: 90,
            },
            longitude: {
                type: Number,
                required: true,
                min: -180,
                max: 180,
            },
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

/* Index for location */
MedicalShopSchema.index({
    "location.latitude": 1,
    "location.longitude": 1,
});

module.exports = mongoose.model("MedicalShop", MedicalShopSchema);
