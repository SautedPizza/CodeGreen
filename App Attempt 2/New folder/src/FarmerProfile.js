import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { Person as PersonIcon, Save as SaveIcon } from '@mui/icons-material';
import { useLanguage } from './App';
import { useAuth } from './AuthContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const FarmerProfile = () => {
  const { t, language, setFarmerProfile } = useLanguage();
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    name: '',
    aadhaar: '',
    mobile: '',
    email: '',
    address: '',
    district: '',
    landSize: '',
    farmerType: '',
    crops: [],
    landOwnership: 'Owned',
    bankAccount: '',
    hasIrrigation: false,
    hasElectricity: false,
  });

  const districts = [
    'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
    'Tirunelveli', 'Thanjavur', 'Vellore', 'Erode', 'Tiruppur'
  ];

  const crops = [
    'Paddy', 'Sugarcane', 'Cotton', 'Groundnut', 'Mango',
    'Coconut', 'Banana', 'Turmeric', 'Maize', 'Onion'
  ];

  const farmerTypes = ['Small', 'Marginal', 'Large'];

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCropsChange = (e) => {
    setProfile(prev => ({
      ...prev,
      crops: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!profile.name || !profile.aadhaar || !profile.mobile || !profile.district || !profile.landSize || !profile.farmerType) {
      setError(t('invalidInput'));
      return;
    }

    setLoading(true);

    try {
      // If farmer already exists (by Aadhaar), update instead of creating duplicate
      let response;
      try {
        const existing = await axios.get(`${API_URL}/farmer/${profile.aadhaar}`);
        if (existing?.data?.success && existing.data.data) {
          // Update allowed fields on server
          const updates = {
            mobile: profile.mobile,
            email: profile.email,
            address: profile.address,
            landSize: parseFloat(profile.landSize),
            crops: profile.crops,
            landOwnership: profile.landOwnership,
            bankAccount: profile.bankAccount,
            hasIrrigation: profile.hasIrrigation,
            hasElectricity: profile.hasElectricity,
          };
          response = await axios.put(`${API_URL}/farmer/${profile.aadhaar}`, updates);
        }
      } catch (getErr) {
        // Not found -> proceed to register
      }

      if (!response) {
        response = await axios.post(`${API_URL}/farmer/register`, profile);
      }

      if (response.data.success) {
        setSuccess(true);
        setFarmerProfile(response.data.data);
        // Sync profile into AuthContext / localStorage if available
        try { updateUser && updateUser({ farmerProfile: response.data.data }); } catch (e) { /* ignore */ }
        setTimeout(() => {
          setSuccess(false);
        }, 5000);
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 
        (language === 'ta' ? 'பதிவு தோல்வியடைந்தது' : 'Registration failed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ backgroundColor: '#f1f8e9', minHeight: '90vh', py: 6 }}>
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ff6f00 0%, #c43e00 100%)',
            color: 'white',
          }}
        >
          <Typography
            variant="h3"
            sx={{ fontWeight: 800, mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}
          >
            <PersonIcon sx={{ fontSize: 50, mr: 2 }} />
            {language === 'ta' ? 'விவசாயி சுயவிவரம்' : 'Farmer Profile'}
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95 }}>
            {language === 'ta'
              ? 'தனிப்பயனாக்கப்பட்ட மானிய பரிந்துரைகளைப் பெற உங்கள் விவரங்களைப் பதிவு செய்யுங்கள்'
              : 'Register your details to receive personalized subsidy recommendations'}
          </Typography>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {language === 'ta' 
              ? 'விவசாயி சுயவிவரம் வெற்றிகரமாக பதிவு செய்யப்பட்டது!' 
              : 'Farmer profile registered successfully!'}
          </Alert>
        )}

        <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {/* Personal Information */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mb: 2 }}>
                    {language === 'ta' ? 'தனிப்பட்ட தகவல்' : 'Personal Information'}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label={t('farmerName')}
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label={t('aadhaar')}
                    name="aadhaar"
                    value={profile.aadhaar}
                    onChange={handleChange}
                    inputProps={{ maxLength: 12 }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label={t('mobile')}
                    name="mobile"
                    value={profile.mobile}
                    onChange={handleChange}
                    inputProps={{ maxLength: 10 }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t('email')}
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={language === 'ta' ? 'முகவரி' : 'Address'}
                    name="address"
                    multiline
                    rows={2}
                    value={profile.address}
                    onChange={handleChange}
                  />
                </Grid>

                {/* Farming Information */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#1b5e20', mt: 2, mb: 2 }}>
                    {language === 'ta' ? 'விவசாய தகவல்' : 'Farming Information'}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>{t('district')}</InputLabel>
                    <Select
                      name="district"
                      value={profile.district}
                      onChange={handleChange}
                      label={t('district')}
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
                    label={t('landSize')}
                    name="landSize"
                    type="number"
                    value={profile.landSize}
                    onChange={handleChange}
                    inputProps={{ min: 0, step: 0.1 }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>{t('farmerType')}</InputLabel>
                    <Select
                      name="farmerType"
                      value={profile.farmerType}
                      onChange={handleChange}
                      label={t('farmerType')}
                    >
                      {farmerTypes.map((type) => (
                        <MenuItem key={type} value={type}>
                          {t(type.toLowerCase())}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>{t('crops')}</InputLabel>
                    <Select
                      multiple
                      name="crops"
                      value={profile.crops}
                      onChange={handleCropsChange}
                      label={t('crops')}
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {crops.map((crop) => (
                        <MenuItem key={crop} value={crop}>
                          <Checkbox checked={profile.crops.indexOf(crop) > -1} />
                          {crop}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>{language === 'ta' ? 'நில உரிமை' : 'Land Ownership'}</InputLabel>
                    <Select
                      name="landOwnership"
                      value={profile.landOwnership}
                      onChange={handleChange}
                      label={language === 'ta' ? 'நில உரிமை' : 'Land Ownership'}
                    >
                      <MenuItem value="Owned">{language === 'ta' ? 'சொந்தமானது' : 'Owned'}</MenuItem>
                      <MenuItem value="Leased">{language === 'ta' ? 'குத்தகை' : 'Leased'}</MenuItem>
                      <MenuItem value="Shared">{language === 'ta' ? 'பகிரப்பட்ட' : 'Shared'}</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t('bankAccount')}
                    name="bankAccount"
                    value={profile.bankAccount}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={profile.hasIrrigation}
                        onChange={handleChange}
                        name="hasIrrigation"
                      />
                    }
                    label={language === 'ta' ? 'நீர்ப்பாசன வசதி உள்ளதா?' : 'Has Irrigation Facility?'}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={profile.hasElectricity}
                        onChange={handleChange}
                        name="hasElectricity"
                      />
                    }
                    label={language === 'ta' ? 'மின்சார வசதி உள்ளதா?' : 'Has Electricity?'}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
                    startIcon={<SaveIcon />}
                    sx={{
                      py: 2,
                      fontSize: '1.2rem',
                      background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
                      mt: 2,
                    }}
                  >
                    {loading 
                      ? (language === 'ta' ? 'சேமிக்கிறது...' : 'Saving...') 
                      : (language === 'ta' ? 'சுயவிவரத்தை சேமிக்கவும்' : 'Save Profile')}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default FarmerProfile;
