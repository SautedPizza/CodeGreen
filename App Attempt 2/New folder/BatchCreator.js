import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { QrCode2 as QrCodeIcon, CheckCircle as CheckIcon } from '@mui/icons-material';
import { useLanguage } from '../../App';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const BatchCreator = () => {
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [batchData, setBatchData] = useState(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    cropType: '',
    quantity: '',
    pricePerUnit: '',
    district: '',
    farmerAddress: '',
  });

  useEffect(() => {
    fetchCropsAndDistricts();
  }, [language]);

  const fetchCropsAndDistricts = async () => {
    try {
      const [cropsRes, districtsRes] = await Promise.all([
        axios.get(`${API_URL}/subsidy/crops?language=${language}`),
        axios.get(`${API_URL}/subsidy/districts?language=${language}`)
      ]);

      if (cropsRes.data.success) {
        setCrops(cropsRes.data.data);
      }
      if (districtsRes.data.success) {
        setDistricts(districtsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateMSP = async () => {
    const selectedCrop = crops.find(c => c.name === formData.cropType);
    if (!selectedCrop || selectedCrop.mspRate === 0) {
      return true; // No MSP validation needed
    }

    try {
      const response = await axios.post(`${API_URL}/blockchain/validate-msp`, {
        cropType: formData.cropType,
        offeredPrice: parseFloat(formData.pricePerUnit),
        quantity: parseFloat(formData.quantity)
      });

      if (response.data.success && !response.data.validated) {
        setError(
          language === 'ta'
            ? `விலை குறைந்தபட்ச ஆதரவு விலையை விட குறைவாக உள்ளது. குறைந்தபட்சம்: ₹${response.data.mspRate}`
            : `Price below MSP. Minimum required: ₹${response.data.mspRate}`
        );
        return false;
      }
      return true;
    } catch (err) {
      console.error('MSP validation error:', err);
      return true; // Allow if validation fails
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validate form
    if (!formData.cropType || !formData.quantity || !formData.pricePerUnit || !formData.district) {
      setError(t('invalidInput'));
      return;
    }

    // Validate MSP
    const mspValid = await validateMSP();
    if (!mspValid) {
      return;
    }

    setLoading(true);

    try {
      const selectedCrop = crops.find(c => c.name === formData.cropType);
      const mspRate = selectedCrop?.mspRate || 0;

      const response = await axios.post(`${API_URL}/blockchain/register-batch`, {
        ...formData,
        quantity: parseFloat(formData.quantity),
        pricePerUnit: parseFloat(formData.pricePerUnit),
        mspRate: mspRate,
        farmerAddress: formData.farmerAddress || '0x0000000000000000000000000000000000000000'
      });

      if (response.data.success) {
        setBatchData(response.data.data);
        setSuccess(true);
        setQrDialogOpen(true);
        
        // Reset form
        setFormData({
          cropType: '',
          quantity: '',
          pricePerUnit: '',
          district: '',
          farmerAddress: '',
        });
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

  const downloadQR = () => {
    if (batchData && batchData.qrCode) {
      const link = document.createElement('a');
      link.href = batchData.qrCode;
      link.download = `batch-${batchData.batchId}.png`;
      link.click();
    }
  };

  return (
    <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 3,
            color: '#1b5e20',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <QrCodeIcon />
          {t('registerBatch')}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }} icon={<CheckIcon />}>
            {t('batchRegistered')}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('cropType')}</InputLabel>
                <Select
                  name="cropType"
                  value={formData.cropType}
                  onChange={handleChange}
                  label={t('cropType')}
                >
                  {crops.map((crop) => (
                    <MenuItem key={crop.code} value={crop.name}>
                      {crop.name}
                      {crop.mspRate > 0 && ` (MSP: ₹${crop.mspRate}/${crop.unit})`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('district')}</InputLabel>
                <Select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  label={t('district')}
                >
                  {districts.map((district) => (
                    <MenuItem key={district.code} value={district.name}>
                      {district.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label={`${t('quantity')} (kg)`}
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleChange}
                inputProps={{ min: 1, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label={`${t('price')} (₹/kg)`}
                name="pricePerUnit"
                type="number"
                value={formData.pricePerUnit}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label={language === 'ta' ? 'வாலட் முகவரி (விருப்பம்)' : 'Wallet Address (Optional)'}
                name="farmerAddress"
                value={formData.farmerAddress}
                onChange={handleChange}
                placeholder="0x..."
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
                  background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  t('submit')
                )}
              </Button>
            </Grid>
          </Grid>
        </form>

        {/* QR Code Dialog */}
        <Dialog
          open={qrDialogOpen}
          onClose={() => setQrDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ textAlign: 'center', fontWeight: 700 }}>
            {language === 'ta' ? 'தொகுதி பதிவு வெற்றி!' : 'Batch Registered Successfully!'}
          </DialogTitle>
          <DialogContent>
            {batchData && (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#2e7d32' }}>
                  {t('batchId')}: {batchData.batchId}
                </Typography>
                <Box
                  component="img"
                  src={batchData.qrCode}
                  alt="QR Code"
                  sx={{
                    width: '100%',
                    maxWidth: 300,
                    height: 'auto',
                    mx: 'auto',
                    mb: 2,
                  }}
                />
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {language === 'ta'
                    ? 'இந்த QR குறியீட்டை ஸ்கேன் செய்து தொகுதியை கண்காணிக்கவும்'
                    : 'Scan this QR code to track the batch'}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
            <Button
              onClick={downloadQR}
              variant="contained"
              sx={{ mr: 2 }}
            >
              {language === 'ta' ? 'QR பதிவிறக்கம்' : 'Download QR'}
            </Button>
            <Button
              onClick={() => setQrDialogOpen(false)}
              variant="outlined"
            >
              {t('cancel')}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default BatchCreator;
