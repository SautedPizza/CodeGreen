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
  Alert,
  Paper,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  Agriculture as FarmerIcon,
  StoreMallDirectory as RetailerIcon,
  ShoppingCart as ConsumerIcon,
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../App';

const SignIn = () => {
  const navigate = useNavigate();
  const { signin } = useAuth();
  const { t, language } = useLanguage();
  
  const [userType, setUserType] = useState(0); // 0: farmer, 1: retailer, 2: consumer
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const userTypes = ['farmer', 'retailer', 'consumer'];
  
  const userTypeConfig = {
    farmer: {
      icon: <FarmerIcon sx={{ fontSize: 50 }} />,
      title: language === 'ta' ? 'விவசாயி' : 'Farmer',
      color: '#2e7d32',
      description: language === 'ta' 
        ? 'விளைபொருட்களை பதிவு செய்து விற்கவும்' 
        : 'Register and sell your produce',
    },
    retailer: {
      icon: <RetailerIcon sx={{ fontSize: 50 }} />,
      title: language === 'ta' ? 'சில்லறை விற்பனையாளர்' : 'Retailer',
      color: '#ff6f00',
      description: language === 'ta'
        ? 'தரமான விளைபொருட்களை வாங்கவும்'
        : 'Purchase quality produce',
    },
    consumer: {
      icon: <ConsumerIcon sx={{ fontSize: 50 }} />,
      title: language === 'ta' ? 'நுகர்வோர்' : 'Consumer',
      color: '#1976d2',
      description: language === 'ta'
        ? 'QR குறியீட்டை ஸ்கேன் செய்து விவரங்களை காணவும்'
        : 'Scan QR codes and track products',
    },
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUserTypeChange = (event, newValue) => {
    if (newValue !== null) {
      setUserType(newValue);
      setError('');
    }
  };

  const validateForm = () => {
    if (!credentials.email || !credentials.password) {
      setError(language === 'ta' 
        ? 'மின்னஞ்சல் மற்றும் கடவுச்சொல் தேவை' 
        : 'Email and password are required');
      return false;
    }

    if (credentials.password.length < 6) {
      setError(language === 'ta'
        ? 'தவறான கடவுச்சொல்'
        : 'Invalid password');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const result = await signin(credentials, userTypes[userType]);

    if (result.success) {
      // Redirect based on user type
      const routes = {
        farmer: '/blockchain',
        retailer: '/blockchain',
        consumer: '/scanner',
      };
      navigate(routes[userTypes[userType]] || '/');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const currentUserType = userTypes[userType];
  const currentConfig = userTypeConfig[currentUserType];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e8f5e9 0%, #fff3e0 100%)',
        py: 6,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: `linear-gradient(135deg, ${currentConfig.color} 0%, ${currentConfig.color}dd 100%)`,
            color: 'white',
            textAlign: 'center',
          }}
        >
          <Box sx={{ mb: 2 }}>
            {currentConfig.icon}
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
            {language === 'ta' ? 'உள்நுழையவும்' : 'Sign In'}
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95 }}>
            {currentConfig.description}
          </Typography>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            {/* User Type Tabs */}
            <Tabs
              value={userType}
              onChange={handleUserTypeChange}
              variant="fullWidth"
              sx={{
                mb: 4,
                '& .MuiTab-root': {
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                },
                '& .Mui-selected': {
                  color: currentConfig.color,
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: currentConfig.color,
                  height: 3,
                },
              }}
            >
              <Tab 
                label={language === 'ta' ? 'விவசாயி' : 'Farmer'} 
                icon={<FarmerIcon />}
                iconPosition="start"
              />
              <Tab 
                label={language === 'ta' ? 'சில்லறை' : 'Retailer'} 
                icon={<RetailerIcon />}
                iconPosition="start"
              />
              <Tab 
                label={language === 'ta' ? 'நுகர்வோர்' : 'Consumer'} 
                icon={<ConsumerIcon />}
                iconPosition="start"
              />
            </Tabs>

            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    required
                    label={language === 'ta' ? 'மின்னஞ்சல்' : 'Email Address'}
                    name="email"
                    type="email"
                    value={credentials.email}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon />
                        </InputAdornment>
                      ),
                    }}
                    autoFocus
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    required
                    label={language === 'ta' ? 'கடவுச்சொல்' : 'Password'}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={credentials.password}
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
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
                    sx={{
                      py: 2,
                      fontSize: '1.2rem',
                      background: `linear-gradient(135deg, ${currentConfig.color} 0%, ${currentConfig.color}dd 100%)`,
                    }}
                  >
                    {loading 
                      ? (language === 'ta' ? 'உள்நுழைகிறது...' : 'Signing In...') 
                      : (language === 'ta' ? 'உள்நுழையவும்' : 'Sign In')}
                  </Button>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" align="center" color="textSecondary">
                    {language === 'ta' ? 'கணக்கு இல்லையா?' : "Don't have an account?"}{' '}
                    <Link
                      to="/signup"
                      style={{
                        color: currentConfig.color,
                        textDecoration: 'none',
                        fontWeight: 600,
                      }}
                    >
                      {language === 'ta' ? 'பதிவு செய்யுங்கள்' : 'Sign Up'}
                    </Link>
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" align="center">
                    <Link
                      to="#"
                      style={{
                        color: currentConfig.color,
                        textDecoration: 'none',
                        fontWeight: 500,
                      }}
                    >
                      {language === 'ta' ? 'கடவுச்சொல் மறந்துவிட்டதா?' : 'Forgot Password?'}
                    </Link>
                  </Typography>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        {/* Demo Credentials Info */}
        <Paper
          sx={{
            mt: 3,
            p: 3,
            borderRadius: 3,
            backgroundColor: '#f5f5f5',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
            {language === 'ta' ? 'டெமோ கணக்குகள்' : 'Demo Accounts'}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ fontSize: '0.9rem' }}>
            <strong>Farmer:</strong> farmer@demo.com / demo123<br />
            <strong>Retailer:</strong> retailer@demo.com / demo123<br />
            <strong>Consumer:</strong> consumer@demo.com / demo123
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default SignIn;
