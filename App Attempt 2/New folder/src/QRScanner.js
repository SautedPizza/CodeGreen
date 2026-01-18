import React, { useState } from 'react';
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  TextField,
  Grid,
  Divider,
  Chip,
  Alert,
  IconButton,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab';
import {
  QrCodeScanner as ScannerIcon,
  Search as SearchIcon,
  Agriculture as FarmIcon,
  LocalShipping as ShippingIcon,
  Verified as VerifiedIcon,
  AttachMoney as MoneyIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  CheckCircle as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useLanguage } from './App';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const QRScanner = () => {
  const { t, language } = useLanguage();
  const [batchId, setBatchId] = useState('');
  const [batchData, setBatchData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!batchId.trim()) {
      setError(language === 'ta' ? 'தொகுதி ID உள்ளிடவும்' : 'Please enter Batch ID');
      return;
    }

    setLoading(true);
    setError('');
    setBatchData(null);
    setTransactions([]);

    try {
      const response = await axios.get(`${API_URL}/blockchain/batch/${batchId}`);
      
      if (response.data.success) {
        setBatchData(response.data.data);
        
        // Fetch transaction history
        try {
          const txResponse = await axios.get(`${API_URL}/blockchain/transactions/${batchId}`);
          if (txResponse.data.success) {
            setTransactions(txResponse.data.data);
          }
        } catch (txErr) {
          console.error('Failed to fetch transactions:', txErr);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 
        (language === 'ta' ? 'தொகுதி கண்டுபிடிக்கப்படவில்லை' : 'Batch not found')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setBatchId('');
    setBatchData(null);
    setTransactions([]);
    setError('');
  };

  const getStatusColor = (status) => {
    const colors = {
      0: '#9e9e9e', // Registered
      1: '#ff9800', // InTransit
      2: '#2196f3', // QualityChecked
      3: '#9c27b0', // PriceNegotiated
      4: '#ffc107', // PaymentEscrowed
      5: '#4caf50', // Delivered
      6: '#2e7d32', // Completed
      7: '#f44336', // Cancelled
    };
    return colors[status] || '#757575';
  };

  const getStatusText = (status) => {
    const statuses = {
      0: language === 'ta' ? 'பதிவு செய்யப்பட்டது' : 'Registered',
      1: language === 'ta' ? 'போக்குவரத்தில்' : 'In Transit',
      2: language === 'ta' ? 'தர சோதனை' : 'Quality Checked',
      3: language === 'ta' ? 'விலை பேச்சுவார்த்தை' : 'Price Negotiated',
      4: language === 'ta' ? 'கட்டணம் எஸ்க்ரோ' : 'Payment Escrowed',
      5: language === 'ta' ? 'வழங்கப்பட்டது' : 'Delivered',
      6: language === 'ta' ? 'முடிந்தது' : 'Completed',
      7: language === 'ta' ? 'ரத்து செய்யப்பட்டது' : 'Cancelled',
    };
    return statuses[status] || 'Unknown';
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e3f2fd 0%, #fff3e0 100%)',
        py: 6,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            color: 'white',
            textAlign: 'center',
          }}
        >
          <ScannerIcon sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
            {language === 'ta' ? 'QR குறியீடு ஸ்கேனர்' : 'QR Code Scanner'}
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95 }}>
            {language === 'ta'
              ? 'விளைபொருள் விவரங்களையும் விநியோக சங்கிலியையும் கண்காணிக்கவும்'
              : 'Track produce details and supply chain journey'}
          </Typography>
        </Paper>

        {/* Search Section */}
        <Card sx={{ borderRadius: 4, boxShadow: 3, mb: 4 }}>
          <CardContent sx={{ p: 4 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label={language === 'ta' ? 'தொகுதி ID உள்ளிடவும்' : 'Enter Batch ID'}
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="TN-COI-1234567890-ABCD"
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />,
                    endAdornment: batchId && (
                      <IconButton size="small" onClick={handleClear}>
                        <CloseIcon />
                      </IconButton>
                    ),
                  }}
                  sx={{ fontSize: '1.1rem' }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleSearch}
                  disabled={loading}
                  sx={{
                    py: 2,
                    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                  }}
                >
                  {loading 
                    ? (language === 'ta' ? 'தேடுகிறது...' : 'Searching...') 
                    : (language === 'ta' ? 'தேடு' : 'Search')}
                </Button>
              </Grid>
            </Grid>

            {error && (
              <Alert severity="error" sx={{ mt: 3 }}>
                {error}
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Batch Details */}
        {batchData && (
          <>
            <Grid container spacing={3}>
              {/* Overview Card */}
              <Grid item xs={12}>
                <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <VerifiedIcon sx={{ fontSize: 40, color: '#2e7d32', mr: 2 }} />
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {language === 'ta' ? 'தொகுதி சரிபார்க்கப்பட்டது' : 'Batch Verified'}
                        </Typography>
                        <Chip
                          label={getStatusText(batchData.status)}
                          sx={{
                            mt: 1,
                            backgroundColor: getStatusColor(batchData.status),
                            color: 'white',
                            fontWeight: 600,
                          }}
                        />
                      </Box>
                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <FarmIcon sx={{ fontSize: 40, color: '#2e7d32', mb: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'பயிர் வகை' : 'Crop Type'}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {batchData.cropType}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <MoneyIcon sx={{ fontSize: 40, color: '#ff6f00', mb: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'அளவு' : 'Quantity'}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {batchData.quantity} kg
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <MoneyIcon sx={{ fontSize: 40, color: '#1976d2', mb: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'விலை' : 'Price'}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {formatAmount(batchData.pricePerUnit)}/kg
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <LocationIcon sx={{ fontSize: 40, color: '#9c27b0', mb: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'மாவட்டம்' : 'District'}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {batchData.district}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Farmer Details */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 4, boxShadow: 3, height: '100%' }}>
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                      <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                      {language === 'ta' ? 'விவசாயி விவரங்கள்' : 'Farmer Details'}
                    </Typography>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        {language === 'ta' ? 'முகவரி' : 'Address'}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.9rem',
                          wordBreak: 'break-all',
                          backgroundColor: '#f5f5f5',
                          p: 1,
                          borderRadius: 1,
                        }}
                      >
                        {batchData.farmer}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                      <CheckIcon sx={{ color: '#2e7d32', mr: 1 }} />
                      <Typography variant="body2" color="textSecondary">
                        {language === 'ta' 
                          ? 'பிளாக்செயினில் சரிபார்க்கப்பட்டது' 
                          : 'Verified on Blockchain'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Buyer Details */}
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 4, boxShadow: 3, height: '100%' }}>
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                      <ShippingIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                      {language === 'ta' ? 'வாங்குபவர் விவரங்கள்' : 'Buyer Details'}
                    </Typography>

                    {batchData.buyer && batchData.buyer !== '0x0000000000000000000000000000000000000000' ? (
                      <>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'முகவரி' : 'Address'}
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{
                              fontFamily: 'monospace',
                              fontSize: '0.9rem',
                              wordBreak: 'break-all',
                              backgroundColor: '#f5f5f5',
                              p: 1,
                              borderRadius: 1,
                            }}
                          >
                            {batchData.buyer}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                          <CheckIcon sx={{ color: '#2e7d32', mr: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            {language === 'ta' ? 'கட்டணம் எஸ்க்ரோ' : 'Payment Escrowed'}
                          </Typography>
                        </Box>
                      </>
                    ) : (
                      <Alert severity="info">
                        {language === 'ta' 
                          ? 'இன்னும் வாங்குபவர் ஒதுக்கப்படவில்லை' 
                          : 'No buyer assigned yet'}
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Supply Chain Timeline */}
              {transactions.length > 0 && (
                <Grid item xs={12}>
                  <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
                    <CardContent sx={{ p: 4 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                        {language === 'ta' ? 'விநியோக சங்கிலி வரலாறு' : 'Supply Chain History'}
                      </Typography>

                      <Timeline position="alternate">
                        {transactions.map((tx, index) => (
                          <TimelineItem key={index}>
                            <TimelineSeparator>
                              <TimelineDot color="primary">
                                {tx.type === 'Registration' && <FarmIcon />}
                                {tx.type === 'Payment' && <MoneyIcon />}
                                {tx.type === 'Transit' && <ShippingIcon />}
                                {tx.type === 'Delivery' && <CheckIcon />}
                              </TimelineDot>
                              {index < transactions.length - 1 && <TimelineConnector />}
                            </TimelineSeparator>
                            <TimelineContent>
                              <Paper elevation={3} sx={{ p: 2, maxWidth: 600 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                  {tx.type}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                  {new Date(tx.timestamp || tx.time || Date.now()).toLocaleString()}
                                </Typography>
                                { (tx.details || tx.description || tx.note) && (
                                  <Typography variant="body2" sx={{ mt: 1 }}>
                                    {tx.details || tx.description || tx.note}
                                  </Typography>
                                ) }
                                {tx.location && (
                                  <Typography variant="body2" sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                                    <LocationIcon sx={{ mr: 1, fontSize: '1rem' }} /> {tx.location}
                                  </Typography>
                                )}
                                {typeof tx.amount !== 'undefined' && (
                                  <Typography variant="body2" sx={{ mt: 1, fontWeight: 700 }}>
                                    {formatAmount(tx.amount)}
                                  </Typography>
                                )}
                              </Paper>
                            </TimelineContent>
                          </TimelineItem>
                        ))}
                      </Timeline>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          </>
        )}
      </Container>
    </Box>
  );
};

export default QRScanner;
