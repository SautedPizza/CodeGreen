const axios = require('axios');

(async () => {
  try {
    const ts = Date.now();
    const email = `cliuser+${ts}@example.com`;
    const aadhaar = String(Math.floor(100000000000 + Math.random() * 900000000000));

    const payload = {
      name: 'CLI User',
      email,
      mobile: '9999999990',
      password: 'Pass1234',
      userType: 'farmer',
      aadhaar,
      district: 'Chennai',
      landSize: '1.0',
      farmerType: 'Small'
    };

    const res = await axios.post('http://localhost:5000/api/auth/signup', payload, { headers: { 'Content-Type': 'application/json' } });
    console.log('CREATED');
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('STATUS', err.response.status);
      console.error(JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('ERROR', err.message);
    }
  }
})();
