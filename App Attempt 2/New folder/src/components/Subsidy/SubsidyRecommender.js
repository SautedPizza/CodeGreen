import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Chip,
  Button,
  Alert,
  CircularProgress,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link as MuiLink,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckIcon,
  OpenInNew as OpenInNewIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../App';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const SubsidyRecommender = ({ farmerProfile }) => {
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState('');
  const [eligibilityResult, setEligibilityResult] = useState(null);

  const getRecommendations = async () => {
    if (!farmerProfile) {
      setError(language === 'ta' ? 'விவசாயி சுயவிவரம் தேவை' : 'Farmer profile required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/subsidy/recommend`, {
        ...farmerProfile,
        language
      });

      if (response.data.success) {
        setRecommendations(response.data.recommendations);
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 
        (language === 'ta' ? 'பரிந்துரைகள் பெற முடியவில்லை' : 'Failed to get recommendations')
      );
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Direct Income Support': '#4caf50',
      'Irrigation': '#2196f3',
      'Crop Insurance': '#ff9800',
      'Energy': '#ffc107',
      'Credit': '#9c27b0',
      'Organic Farming': '#8bc34a',
      'Mechanization': '#607d8b',
      'Horticulture': '#e91e63',
    };
    return colors[category] || '#757575';
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleCheckEligibility = async (subsidyId) => {
    if (!farmerProfile) {
      setError(language === 'ta' ? 'விவசாயி சுயவிவரம் தேவை' : 'Farmer profile required');
      return;
    }

    setEligibilityResult(null);
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/subsidy/check-eligibility`, {
        subsidyId,
        farmerProfile
      });

      if (res.data && res.data.success) {
        setEligibilityResult({
          subsidyId,
          success: true,
          eligible: res.data.eligible,
          missingCriteria: res.data.missingCriteria || []
        });
      } else {
        setEligibilityResult({ subsidyId, success: false });
      }
    } catch (err) {
      setEligibilityResult({ subsidyId, success: false });
      console.error('Eligibility check failed:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: '#1b5e20',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <TrendingUpIcon sx={{ fontSize: 40 }} />
          {t('subsidyRecommendations')}
        </Typography>
        <Typography variant="body1" sx={{ color: '#558b2f', mb: 3 }}>
          {language === 'ta'
            ? 'உங்கள் விவசாய சுயவிவரத்தின் அடிப்படையில் AI-இயங்கும் மானிய பரிந்துரைகள்'
            : 'AI-powered subsidy recommendations based on your farming profile'}
        </Typography>

        {farmerProfile && (
          <Card sx={{ mb: 3, borderRadius: 3, background: '#e8f5e9' }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                {language === 'ta' ? 'உங்கள் சுயவிவரம்' : 'Your Profile'}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="textSecondary">
                    {t('landSize')}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {farmerProfile.landSize} acres
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="textSecondary">
                    {t('farmerType')}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {t(farmerProfile.farmerType.toLowerCase())}
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="textSecondary">
                    {t('district')}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {farmerProfile.district}
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" color="textSecondary">
                    {t('crops')}
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {farmerProfile.crops?.join(', ')}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        <Button
          variant="contained"
          size="large"
          onClick={getRecommendations}
          disabled={loading || !farmerProfile}
          sx={{
            background: 'linear-gradient(135deg, #ff6f00 0%, #c43e00 100%)',
            fontSize: '1.1rem',
            px: 4,
            py: 1.5,
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            language === 'ta' ? 'பரிந்துரைகளைப் பெறுங்கள்' : 'Get Recommendations'
          )}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, mb: 3, color: '#1b5e20' }}
          >
            {language === 'ta'
              ? `${recommendations.length} மானியங்கள் பரிந்துரைக்கப்படுகின்றன`
              : `${recommendations.length} Subsidies Recommended`}
          </Typography>

          <Grid container spacing={3}>
            {recommendations.map((rec, index) => (
              <Grid item xs={12} key={rec.subsidy.id}>
                <Card
                  sx={{
                    borderRadius: 4,
                    overflow: 'hidden',
                    border: index < 3 ? '3px solid #ff6f00' : 'none',
                    position: 'relative',
                  }}
                >
                  {index < 3 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        backgroundColor: '#ff6f00',
                        color: 'white',
                        px: 2,
                        py: 0.5,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        zIndex: 1,
                      }}
                    >
                      <StarIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        {language === 'ta' ? 'சிறந்த பொருத்தம்' : 'Top Match'}
                      </Typography>
                    </Box>
                  )}

                  <Accordion defaultExpanded={index === 0}>
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{ backgroundColor: '#f1f8e9' }}
                    >
                      <Box sx={{ width: '100%', pr: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, color: '#1b5e20', flexGrow: 1 }}
                          >
                            {rec.subsidy.displayName || rec.subsidy.name}
                          </Typography>
                          <Chip
                            label={`${rec.matchPercentage}% ${language === 'ta' ? 'பொருத்தம்' : 'Match'}`}
                            color="success"
                            sx={{ fontWeight: 700 }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={rec.subsidy.category}
                            size="small"
                            sx={{
                              backgroundColor: getCategoryColor(rec.subsidy.category),
                              color: 'white',
                            }}
                          />
                          <Chip
                            label={formatAmount(rec.subsidy.amount)}
                            size="small"
                            sx={{
                              backgroundColor: '#2e7d32',
                              color: 'white',
                              fontWeight: 700,
                            }}
                          />
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={rec.matchPercentage}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                              backgroundColor: '#2e7d32',
                            },
                          }}
                        />
                      </Box>
                    </AccordionSummary>

                    <AccordionDetails>
                      <Box sx={{ p: 2 }}>
                        <Typography
                          variant="body1"
                          sx={{ mb: 3, lineHeight: 1.8 }}
                        >
                          {rec.subsidy.displayDescription || rec.subsidy.description}
                        </Typography>

                        {rec.reasons.length > 0 && (
                          <Box sx={{ mb: 3 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 700, mb: 1, color: '#2e7d32' }}
                            >
                              {language === 'ta' ? 'ஏன் பரிந்துரைக்கப்படுகிறது:' : 'Why Recommended:'}
                            </Typography>
                            {rec.reasons.map((reason, i) => (
                              <Box
                                key={i}
                                sx={{ display: 'flex', alignItems: 'start', mb: 1 }}
                              >
                                <CheckIcon
                                  sx={{ color: '#2e7d32', mr: 1, mt: 0.3, fontSize: 20 }}
                                />
                                <Typography variant="body2">{reason}</Typography>
                              </Box>
                            ))}
                          </Box>
                        )}

                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 700, mb: 1 }}
                            >
                              {t('eligibilityCriteria')}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              • {language === 'ta' ? 'குறைந்தபட்ச நிலம்' : 'Min Land'}: {rec.subsidy.eligibility.minLandSize} acres
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              • {language === 'ta' ? 'விவசாயி வகை' : 'Farmer Type'}: {rec.subsidy.eligibility.farmerType.join(', ')}
                            </Typography>
                            <Typography variant="body2">
                              • {language === 'ta' ? 'பயிர்கள்' : 'Crops'}: {rec.subsidy.eligibility.crops.join(', ')}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 700, mb: 1 }}
                            >
                              {t('requiredDocuments')}
                            </Typography>
                            {rec.subsidy.documents.map((doc, i) => (
                              <Typography key={i} variant="body2" sx={{ mb: 0.5 }}>
                                • {doc}
                              </Typography>
                            ))}
                          </Grid>
                        </Grid>

                        <Box sx={{ mt: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
                          <Button
                            variant="contained"
                            endIcon={<OpenInNewIcon />}
                            href={rec.subsidy.applicationUrl || '#'}
                            target={rec.subsidy.applicationUrl ? '_blank' : undefined}
                            disabled={!rec.subsidy.applicationUrl}
                            sx={{
                              background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
                            }}
                          >
                            {t('applyNow')}
                          </Button>
                          <Button variant="outlined" onClick={() => handleCheckEligibility(rec.subsidy.id)}>
                            {t('checkEligibility')}
                          </Button>
                        </Box>
                        {eligibilityResult && eligibilityResult.subsidyId === rec.subsidy.id && (
                          <Box sx={{ mt: 2 }}>
                            {eligibilityResult.success ? (
                              eligibilityResult.eligible ? (
                                <Alert severity="success">{language === 'ta' ? 'உங்களுக்கு தகுதி உள்ளது' : 'You are eligible for this subsidy'}</Alert>
                              ) : (
                                <Alert severity="warning">{language === 'ta' ? 'தகுதி இல்லை: ' : 'Not eligible: '}{eligibilityResult.missingCriteria.join('; ')}</Alert>
                              )
                            ) : (
                              <Alert severity="error">{language === 'ta' ? 'தகவல் பெற முடியவில்லை' : 'Failed to check eligibility'}</Alert>
                            )}
                          </Box>
                        )}
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {!farmerProfile && !loading && (
        <Alert severity="info" sx={{ mt: 3 }}>
          {language === 'ta'
            ? 'மானிய பரிந்துரைகளைப் பெற உங்கள் விவசாயி சுயவிவரத்தை முடிக்கவும்'
            : 'Please complete your farmer profile to get subsidy recommendations'}
        </Alert>
      )}
    </Box>
  );
};

export default SubsidyRecommender;
