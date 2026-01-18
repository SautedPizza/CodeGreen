import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';
import BatchCreator from '../components/Blockchain/BatchCreator';
import { useLanguage } from '../App';

const BlockchainTracker = () => {
  const { language } = useLanguage();

  return (
    <Box sx={{ backgroundColor: '#f1f8e9', minHeight: '90vh', py: 6 }}>
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
            color: 'white',
          }}
        >
          <Typography
            variant="h3"
            sx={{ fontWeight: 800, mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}
          >
            {language === 'ta' ? 'பிளாக்செயின் விநியோக சங்கிலி' : 'Blockchain Supply Chain Tracker'}
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.95 }}>
            {language === 'ta'
              ? 'உங்கள் விளைபொருட்களை பதிவு செய்து, வெளிப்படையான விலை நிர்ணயத்துடன் விநியோக சங்கிலியை கண்காணிக்கவும்'
              : 'Register your produce and track the supply chain with transparent pricing'}
          </Typography>
        </Paper>

        <BatchCreator />

        {/* Features Info */}
        <Box sx={{ mt: 4, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1b5e20' }}>
              {language === 'ta' ? '🔒 பாதுகாப்பான பரிவர்த்தனைகள்' : '🔒 Secure Transactions'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#558b2f' }}>
              {language === 'ta'
                ? 'பிளாக்செயின் தொழில்நுட்பம் அனைத்து பரிவர்த்தனைகளையும் பாதுகாப்பாகவும் மாற்ற முடியாததாகவும் வைத்திருக்கிறது'
                : 'Blockchain technology ensures all transactions are secure and immutable'}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1b5e20' }}>
              {language === 'ta' ? '💰 MSP உத்தரவாதம்' : '💰 MSP Guarantee'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#558b2f' }}>
              {language === 'ta'
                ? 'ஸ்மார்ட் ஒப்பந்தங்கள் குறைந்தபட்ச ஆதரவு விலையை கீழே செல்லும் பரிவர்த்தனைகளை தடுக்கின்றன'
                : 'Smart contracts prevent transactions below Minimum Support Price'}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1b5e20' }}>
              {language === 'ta' ? '📱 QR குறியீடு கண்காணிப்பு' : '📱 QR Code Tracking'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#558b2f' }}>
              {language === 'ta'
                ? 'ஒவ்வொரு தொகுதிக்கும் தனிப்பட்ட QR குறியீடு பெறுங்கள் எளிதான கண்காணிப்புக்கு'
                : 'Get unique QR code for each batch for easy tracking'}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1b5e20' }}>
              {language === 'ta' ? '🤝 எஸ்க்ரோ கட்டணங்கள்' : '🤝 Escrow Payments'}
            </Typography>
            <Typography variant="body1" sx={{ color: '#558b2f' }}>
              {language === 'ta'
                ? 'விநியோகம் உறுதிப்படுத்தப்பட்ட பிறகு மட்டுமே கட்டணங்கள் வெளியிடப்படும்'
                : 'Payments released only after delivery confirmation'}
            </Typography>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default BlockchainTracker;
