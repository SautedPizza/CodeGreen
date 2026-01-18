import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Paper,
} from '@mui/material';
import { Link } from 'react-router-dom';
import {
  QrCode as QrCodeIcon,
  AccountBalance as BlockchainIcon,
  MonetizationOn as SubsidyIcon,
  Security as SecurityIcon,
  Verified as VerifiedIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { useLanguage } from '../App';

const Home = () => {
  const { t, language } = useLanguage();

  const features = [
    {
      icon: <BlockchainIcon sx={{ fontSize: 60, color: '#2e7d32' }} />,
      title: language === 'ta' ? 'பிளாக்செயின் வெளிப்படைத்தன்மை' : 'Blockchain Transparency',
      description: language === 'ta' 
        ? 'பண்ணை முதல் நுகர்வோர் வரை முழு விநியோக சங்கிலியை கண்காணிக்கவும்'
        : 'Track complete supply chain from farm to consumer with immutable records',
    },
    {
      icon: <SubsidyIcon sx={{ fontSize: 60, color: '#ff6f00' }} />,
      title: language === 'ta' ? 'AI மானிய பரிந்துரைகள்' : 'AI Subsidy Recommendations',
      description: language === 'ta'
        ? 'உங்கள் சுயவிவரத்திற்கு ஏற்ற மானியங்களை AI மூலம் கண்டறியவும்'
        : 'Get intelligent subsidy recommendations tailored to your farming profile',
    },
    {
      icon: <QrCodeIcon sx={{ fontSize: 60, color: '#2e7d32' }} />,
      title: language === 'ta' ? 'QR குறியீடு கண்காணிப்பு' : 'QR Code Tracking',
      description: language === 'ta'
        ? 'ஒவ்வொரு தொகுதிக்கும் தனிப்பட்ட QR குறியீடு மூலம் எளிதான கண்காணிப்பு'
        : 'Easy tracking with unique QR codes for every produce batch',
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 60, color: '#ff6f00' }} />,
      title: language === 'ta' ? 'MSP அமல்படுத்தல்' : 'MSP Enforcement',
      description: language === 'ta'
        ? 'குறைந்தபட்ச ஆதரவு விலை உத்தரவாதம் ஸ்மார்ட் ஒப்பந்தங்கள் மூலம்'
        : 'Guaranteed Minimum Support Price through smart contracts',
    },
    {
      icon: <VerifiedIcon sx={{ fontSize: 60, color: '#2e7d32' }} />,
      title: language === 'ta' ? 'எஸ்க்ரோ கட்டணங்கள்' : 'Escrow Payments',
      description: language === 'ta'
        ? 'பாதுகாப்பான கட்டணங்கள் விநியோகம் உறுதிப்படுத்தப்பட்ட பிறகு'
        : 'Secure payments released only after delivery confirmation',
    },
    {
      icon: <TrendingUpIcon sx={{ fontSize: 60, color: '#ff6f00' }} />,
      title: language === 'ta' ? 'நேரடி வருமானம்' : 'Direct Income',
      description: language === 'ta'
        ? 'நடுத்தர வியாபாரிகள் இல்லாமல் நேரடி சந்தை அணுகல்'
        : 'Direct market access without middlemen for better profits',
    },
  ];

  return (
    <Box sx={{ minHeight: '90vh', backgroundColor: '#f1f8e9' }}>
      {/* Hero Section */}
      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
          color: 'white',
          py: 10,
          borderRadius: 0,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  mb: 3,
                  fontSize: { xs: '2rem', md: '3rem' },
                  textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                }}
              >
                {t('welcomeMessage')}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.8,
                  fontSize: { xs: '1rem', md: '1.3rem' },
                }}
              >
                {t('platformDescription')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  component={Link}
                  to="/blockchain"
                  variant="contained"
                  size="large"
                  sx={{
                    backgroundColor: '#ff6f00',
                    '&:hover': {
                      backgroundColor: '#c43e00',
                    },
                    fontSize: '1.2rem',
                    px: 4,
                    py: 1.5,
                  }}
                >
                  {t('getStarted')}
                </Button>
                <Button
                  component={Link}
                  to="/subsidy"
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    },
                    fontSize: '1.2rem',
                    px: 4,
                    py: 1.5,
                  }}
                >
                  {t('learnMore')}
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  textAlign: 'center',
                  fontSize: { xs: '6rem', md: '10rem' },
                }}
              >
                🌾
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Paper>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography
          variant="h3"
          align="center"
          sx={{
            fontWeight: 700,
            mb: 6,
            color: '#1b5e20',
            fontSize: { xs: '1.8rem', md: '2.5rem' },
          }}
        >
          {language === 'ta' ? 'எங்கள் சேவைகள்' : 'Our Services'}
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  },
                  borderRadius: 4,
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      mb: 2,
                      color: '#1b5e20',
                      fontSize: '1.3rem',
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: '#558b2f',
                      lineHeight: 1.7,
                      fontSize: '1.05rem',
                    }}
                  >
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Call to Action */}
      <Container maxWidth="md" sx={{ pb: 8 }}>
        <Card
          sx={{
            background: 'linear-gradient(135deg, #ff6f00 0%, #c43e00 100%)',
            color: 'white',
            p: 5,
            textAlign: 'center',
            borderRadius: 4,
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
            {language === 'ta' 
              ? 'இன்றே தொடங்குங்கள்!' 
              : 'Start Your Journey Today!'}
          </Typography>
          <Typography variant="h6" sx={{ mb: 3, opacity: 0.95 }}>
            {language === 'ta'
              ? 'உங்கள் விவசாயத்தை டிஜிட்டல் மயமாக்கி அதிக லாபம் பெறுங்கள்'
              : 'Digitize your farming and earn better profits'}
          </Typography>
          <Button
            component={Link}
            to="/profile"
            variant="contained"
            size="large"
            sx={{
              backgroundColor: 'white',
              color: '#ff6f00',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
              fontSize: '1.2rem',
              px: 5,
              py: 1.5,
            }}
          >
            {language === 'ta' ? 'பதிவு செய்யுங்கள்' : 'Register Now'}
          </Button>
        </Card>
      </Container>
    </Box>
  );
};

export default Home;
