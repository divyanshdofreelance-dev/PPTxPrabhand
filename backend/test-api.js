const axios = require('axios');

async function testAPI() {
  try {
    console.log('Testing API endpoint...');
    const response = await axios.get('http://localhost:5001/api/presentations', {
      params: { workspaceId: 'guest-workspace' },
      headers: { 'auth-token': 'guest' }
    });
    console.log('✅ Success! Found', response.data.length, 'presentations');
    console.log('Presentations:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('❌ Error:', error.response ? error.response.data : error.message);
    console.log('Status:', error.response ? error.response.status : 'N/A');
  }
}

testAPI();
