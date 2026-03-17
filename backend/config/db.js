const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Fix: Drop stray index on 'username' that may exist from previous iterations
    try {
      await mongoose.connection.collection('users').dropIndex('username_1');
      console.log('Dropped stray username index');
    } catch (e) {
      // Ignore if index doesn't exist
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
