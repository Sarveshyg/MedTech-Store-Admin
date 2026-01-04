require('dotenv').config()
const mongoose = require('mongoose')

const MONGO = process.env.MONGO_URL

mongoose.connect(MONGO);

mongoose.connection.on("connected",()=>{
    console.log(`Database connected ...`)
})

mongoose.connection.on("error",()=>{
    console.log(`Database connection failed ...`)
})

module.exports = mongoose