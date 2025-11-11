// Script to delete all presentations from MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

const Presentation = require('./models/Presentation');

async function deleteAllPresentations() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Deleting all presentations...');
    const result = await Presentation.deleteMany({});
    console.log(`✅ Deleted ${result.deletedCount} presentations`);

    await mongoose.connection.close();
    console.log('👋 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteAllPresentations();
