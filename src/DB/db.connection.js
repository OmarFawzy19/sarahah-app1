// getting-started.js
import mongoose from 'mongoose';

const DBconnection = async () => {
    try {
        await mongoose.connect(process.env.DB_URL_LOCAL);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.log(error);
    }
}

export default DBconnection;