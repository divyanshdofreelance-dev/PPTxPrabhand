const mongoose = require('mongoose');
const Presentation = require('./models/Presentation');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/presentation-tool';

async function checkPresentations() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    const presentations = await Presentation.find().sort({ createdAt: -1 }).limit(5);
    
    console.log(`\n📊 Found ${presentations.length} recent presentations:\n`);
    
    presentations.forEach((p, index) => {
      console.log(`${index + 1}. ${p.title}`);
      console.log(`   ID: ${p._id}`);
      console.log(`   User ID: ${p.userId || 'NO USER ID'}`);
      console.log(`   Workspace: ${p.workspace || 'NO WORKSPACE'}`);
      console.log(`   Slides: ${p.slides?.length || 0}`);
      console.log(`   Created: ${p.createdAt}`);
      console.log('');
    });
    
    // Get total count
    const total = await Presentation.countDocuments();
    console.log(`\n📈 Total presentations in database: ${total}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkPresentations();
