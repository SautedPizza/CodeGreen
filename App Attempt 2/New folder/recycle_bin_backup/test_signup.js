const axios = require('axios');

(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/signup', {
      name: 'Test Farmer',
      email: 'testfarmer+1@example.com',
      mobile: '9999999999',
      password: 'test1234',
      userType: 'farmer',
      aadhaar: '123456789012',
      district: 'Chennai',
      landSize: '1.5',
      farmerType: 'Small'
    }, { headers: { 'Content-Type': 'application/json' } });

    console.log('STATUS', res.status);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('ERROR RAW', err);
    if (err.response) {
      console.error('STATUS', err.response.status);
      try {
        console.error('DATA', JSON.stringify(err.response.data, null, 2));
      } catch (e) {
        console.error('DATA RAW', err.response.data);
      }
    } else {
      console.error('ERROR MESSAGE', err.message);
    }
  }
})();
