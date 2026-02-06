const { Sequelize } = require('sequelize');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

// SQL Connection (Sequelize)
let sequelize;
if (process.env.DB_DIALECT === 'sqlite') {
    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: path.join(__dirname, '../../database.sqlite'),
        logging: false
    });
} else {
    sequelize = new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASS,
        {
            host: process.env.DB_HOST,
            dialect: process.env.DB_DIALECT || 'postgres',
            logging: false,
        }
    );
}

// MongoDB Connection
const connectMongo = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log('MongoDB Connected');
    } catch (error) {
        console.warn('MongoDB Connection Failed (Running in SQL-only mode):', error.message);
        // We permit the app to run without Mongo for local dev
    }
};

const connectSQL = async () => {
    try {
        await sequelize.authenticate();
        console.log('SQL Database Connected');
        // Sync models here or in server.js
    } catch (error) {
        console.error('SQL Connection Error:', error);
    }
};

module.exports = { sequelize, connectMongo, connectSQL };
