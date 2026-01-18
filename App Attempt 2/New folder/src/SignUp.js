import React, { useState } from 'react';
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Paper,
  InputAdornment,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  Agriculture as FarmerIcon,
  StoreMallDirectory as RetailerIcon,
  ShoppingCart as ConsumerIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useLanguage } from './App';

  const SignUp = () => {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const { t, language } = useLanguage();
  
    const [userType, setUserType] = useState('farmer');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
      name: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      // Farmer specific
      aadhaar: '',
      district: '',
      landSize: '',
      farmerType: '',
      // Retailer specific
      businessName: '',
      gstNumber: '',
      businessAddress: '',
      // Consumer specific
      address: '',
    });

    const districts = [
      'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
      'Tirunelveli', 'Thanjavur', 'Vellore', 'Erode', 'Tiruppur'
    ];

    const farmerTypes = ['Small', 'Marginal', 'Large'];

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    };

    const handleUserTypeChange = (event, newUserType) => {
      if (newUserType !== null) {
        setUserType(newUserType);
        setError('');
      }
    };

    const validateForm = () => {
      if (!formData.name || !formData.email || !formData.mobile || !formData.password) {
        setError(language === 'ta' ? 'அனைத்து புலங்களையும் நிரப்பவும்' : 'Please fill all required fields');
        return false;
      }

      if (formData.mobile.length !== 10) {
        setError(language === 'ta' ? 'செல்லுபடியான மொபைல் எண் உள்ளிடவும்' : 'Please enter a valid mobile number');
        return false;
      }

      if (formData.password.length < 6) {
        setError(language === 'ta' ? 'கடவுச்சொல் குறைந்தது 6 எழுத்துக்கள் இருக்க வேண்டும்' : 'Password must be at least 6 characters');
        return false;
      }

      if (formData.password !== formData.confirmPassword) {
        setError(language === 'ta' ? 'கடவுச்சொற்கள் பொருந்தவில்லை' : 'Passwords do not match');
        return false;
      }

      // Farmer specific validation
      if (userType === 'farmer') {
        if (!formData.aadhaar || formData.aadhaar.length !== 12) {
          setError(language === 'ta' ? 'செல்லுபடியான ஆதார் எண் உள்ளிடவும்' : 'Please enter a valid Aadhaar number');
          return false;
        }
        if (!formData.district || !formData.landSize || !formData.farmerType) {
          setError(language === 'ta' ? 'விவசாய விவரங்களை நிரப்பவும்' : 'Please fill all farming details');
          return false;
        }
      }

      // Retailer specific validation
      if (userType === 'retailer') {
        if (!formData.businessName || !formData.businessAddress) {
          setError(language === 'ta' ? 'வணிக விவரங்களை நிரப்பவும்' : 'Please fill all business details');
          return false;
        }
      }

      return true;
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setError('');
      setSuccess(false);

      if (!validateForm()) {
        return;
      }

      setLoading(true);

      const result = await signup(formData, userType);

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setError(result.error);
      }

      setLoading(false);
    };

    const userTypeConfig = {
      farmer: {
        icon: <FarmerIcon sx={{ fontSize: 40 }} />,
        title: language === 'ta' ? 'விவசாயி' : 'Farmer',
        description: language === 'ta' ? 'விளைபொருட்களை பதிவு செய்யுங்கள்' : 'Register your produce',
        color: '#2e7d32',
      },
      retailer: {
        icon: <RetailerIcon sx={{ fontSize: 40 }} />,
        title: language === 'ta' ? 'சில்லறை விற்பனையாளர்' : 'Retailer',
        description: language === 'ta' ? 'விளைபொருட்களை வாங்குங்கள்' : 'Purchase produce',
        color: '#ff6f00',
      },
      consumer: {
        icon: <ConsumerIcon sx={{ fontSize: 40 }} />,
        title: language === 'ta' ? 'நுகர்வோர்' : 'Consumer',
        description: language === 'ta' ? 'QR குறியீட்டை ஸ்கேன் செய்யுங்கள்' : 'Scan QR codes',
        color: '#1976d2',
      },
    };

    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #e8f5e9 0%, #fff3e0 100%)',
          py: 6,
        }}
      >
        <Container maxWidth="md">
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              borderRadius: 4,
              background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
              color: 'white',
              textAlign: 'center',
            }}
          >
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              {language === 'ta' ? 'பதிவு செய்யுங்கள்' : 'Sign Up'}
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.95 }}>
              {language === 'ta'
                ? 'தமிழ்நாடு விவசாய தளத்தில் சேருங்கள்'
                : 'Join Tamil Nadu Agricultural Platform'}
            </Typography>
          </Paper>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
              {language === 'ta' ? 'பதிவு வெற்றி! திருப்பி விடுகிறது...' : 'Registration successful! Redirecting...'}
            </Alert>
          )}

          {/* User Type Selection */}
          <Card sx={{ borderRadius: 4, mb: 3, boxShadow: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, textAlign: 'center' }}>
                {language === 'ta' ? 'உங்கள் வகையைத் தேர்ந்தெடுக்கவும்' : 'Select Your Type'}
              </Typography>

              <Grid container spacing={2}>
                {Object.entries(userTypeConfig).map(([type, config]) => (
                  <Grid item xs={12} sm={4} key={type}>
                    <Paper
                      elevation={userType === type ? 8 : 2}
                      sx={{
                        p: 3,
                        textAlign: 'center',
                        cursor: 'pointer',
                        border: userType === type ? `3px solid ${config.color}` : 'none',
                        backgroundColor: userType === type ? `${config.color}15` : 'white',
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 6,
                        },
                      }}
                      onClick={() => setUserType(type)}
                    >
                      <Box sx={{ color: config.color, mb: 1 }}>
                        {config.icon}
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                        {config.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {config.description}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Registration Form */}
          <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  {/* Common Fields */}
                  <Grid item xs={12}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mb: 2 }}>
                      {language === 'ta' ? 'அடிப்படை தகவல்' : 'Basic Information'}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      label={language === 'ta' ? 'பெயர்' : 'Full Name'}
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      label={language === 'ta' ? 'மின்னஞ்சல்' : 'Email'}
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      label={language === 'ta' ? 'மொபைல் எண்' : 'Mobile Number'}
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      inputProps={{ maxLength: 10 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      label={language === 'ta' ? 'கடவுச்சொல்' : 'Password'}
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockIcon />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      label={language === 'ta' ? 'கடவுச்சொல் உறுதிப்படுத்தவும்' : 'Confirm Password'}
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  {/* Farmer Specific Fields */}
                  {userType === 'farmer' && (
                    <>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mb: 2 }}>
                          {language === 'ta' ? 'விவசாய விவரங்கள்' : 'Farming Details'}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          required
                          label={language === 'ta' ? 'ஆதார் எண்' : 'Aadhaar Number'}
                          name="aadhaar"
                          value={formData.aadhaar}
                          onChange={handleChange}
                          inputProps={{ maxLength: 12 }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth required>
                          <InputLabel>{language === 'ta' ? 'மாவட்டம்' : 'District'}</InputLabel>
                          <Select
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            label={language === 'ta' ? 'மாவட்டம்' : 'District'}
                          >
                            {districts.map((d) => (
                              <MenuItem key={d} value={d}>
                                {d}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          required
                          label={language === 'ta' ? 'நில அளவு (ஏக்கர்)' : 'Land Size (Acres)'}
                          name="landSize"
                          type="number"
                          value={formData.landSize}
                          onChange={handleChange}
                          inputProps={{ min: 0, step: 0.1 }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth required>
                          <InputLabel>{language === 'ta' ? 'விவசாயி வகை' : 'Farmer Type'}</InputLabel>
                          <Select
                            name="farmerType"
                            value={formData.farmerType}
                            onChange={handleChange}
                            label={language === 'ta' ? 'விவசாயி வகை' : 'Farmer Type'}
                          >
                            {farmerTypes.map((type) => (
                              <MenuItem key={type} value={type}>
                                {language === 'ta' 
                                  ? type === 'Small' ? 'சிறு' : type === 'Marginal' ? 'குறு' : 'பெரிய'
                                  : type}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </>
                  )}

                  {/* Retailer Specific Fields */}
                  {userType === 'retailer' && (
                    <>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mb: 2 }}>
                          {language === 'ta' ? 'வணிக விவரங்கள்' : 'Business Details'}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          required
                          label={language === 'ta' ? 'வணிக பெயர்' : 'Business Name'}
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleChange}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <BusinessIcon />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label={language === 'ta' ? 'GST எண்' : 'GST Number'}
                          name="gstNumber"
                          value={formData.gstNumber}
                          onChange={handleChange}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          required
                          label={language === 'ta' ? 'வணிக முகவரி' : 'Business Address'}
                          name="businessAddress"
                          value={formData.businessAddress}
                          onChange={handleChange}
                          multiline
                          rows={2}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocationIcon />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>
                    </>
                  )}

                  {/* Consumer Specific Fields */}
                  {userType === 'consumer' && (
                    <>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mb: 2 }}>
                          {language === 'ta' ? 'கூடுதல் தகவல்' : 'Additional Information'}
                        </Typography>
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label={language === 'ta' ? 'முகவரி' : 'Address'}
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          multiline
                          rows={2}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocationIcon />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>
                    </>
                  )}

                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading}
                      sx={{
                        py: 2,
                        fontSize: '1.2rem',
                        background: `linear-gradient(135deg, ${userTypeConfig[userType].color} 0%, ${userTypeConfig[userType].color}dd 100%)`,
                        mt: 2,
                      }}
                    >
                      {loading 
                        ? (language === 'ta' ? 'பதிவு செய்கிறது...' : 'Signing Up...') 
                        : (language === 'ta' ? 'பதிவு செய்யுங்கள்' : 'Sign Up')}
                    </Button>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="body2" align="center" color="textSecondary">
                      {language === 'ta' ? 'ஏற்கனவே கணக்கு உள்ளதா?' : 'Already have an account?'}{' '}
                      <Link
                        to="/signin"
                        style={{
                          color: userTypeConfig[userType].color,
                          textDecoration: 'none',
                          fontWeight: 600,
                        }}
                      >
                        {language === 'ta' ? 'உள்நுழையவும்' : 'Sign In'}
                      </Link>
                    </Typography>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Container>
      </Box>
    );
  };

  export default SignUp;
