require('dotenv').config()
const express = require('express')
const cors = require('cors')
const bodyparser = require('body-parser')
const axios = require('axios')

const app = express()
const PORT = process.env.PORT || 8080

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const AuthApi = require('./Router/Auth/authapi')
const MedApi = require('./Router/Add/addapi')

app.use(bodyparser.json())
app.use(cors({
    origin: ["https://med-hack-o-verse-4x7m.vercel.app", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}))

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} ...`);
})

require('./db')

app.use('/api/auth/', AuthApi)
app.use('/api/add/', MedApi);


app.post("/resolve-google-map", async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: "URL missing" });
    }

    try {
        const response = await axios.get(url, {
            maxRedirects: 5,
            validateStatus: null,
        });

        const finalUrl =
            response.request?.res?.responseUrl || response.config.url;

        let match =
            // Case 1: @lat,lng
            finalUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||

            // Case 2: !3dLAT!4dLNG
            finalUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ||

            // Case 3: q=LAT,LNG
            finalUrl.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||

            // ✅ Case 4: /maps/search/LAT,+LNG
            finalUrl.match(/\/maps\/search\/(-?\d+\.\d+),\+?(-?\d+\.\d+)/);

        if (!match) {
            return res.status(400).json({
                error: "Latitude & Longitude not found",
                finalUrl,
            });
        }

        return res.json({
            latitude: parseFloat(match[1]),
            longitude: parseFloat(match[2]),
            finalUrl,
        });

    } catch (err) {
        return res.status(500).json({
            error: "Failed to resolve Google Maps URL",
            details: err.message,
        });
    }
});

module.exports = app