import React from 'react';
import { Container, Box } from '@mui/material';
import SubsidyRecommender from '../components/Subsidy/SubsidyRecommender';
import { useLanguage } from '../App';

const SubsidyPortal = () => {
  const { farmerProfile } = useLanguage();

  return (
    <Box sx={{ backgroundColor: '#f1f8e9', minHeight: '90vh', py: 6 }}>
      <Container maxWidth="lg">
        <SubsidyRecommender farmerProfile={farmerProfile} />
      </Container>
    </Box>
  );
};

export default SubsidyPortal;
