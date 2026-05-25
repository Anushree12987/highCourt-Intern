import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/highcourt_patan');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // In developer/demo mode, we will log the error but allow the server to boot up with an in-memory/mock fallback if needed
    console.log('Continuing server execution in offline/mock database mode if MongoDB is unavailable.');
  }
};

export default connectDB;
