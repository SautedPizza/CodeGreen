const express = require('express');
const router = express.Router();
const subsidyData = require('./tn-subsidies.json');
const axios = require('axios');

/**
 * @route   GET /api/subsidy/all
 * @desc    Get all available subsidies
 * @access  Public
 */
router.get('/all', (req, res) => {
  try {
    const { language = 'en' } = req.query;

    const subsidies = subsidyData.subsidies.map(subsidy => ({
      ...subsidy,
      displayName: language === 'ta' ? subsidy.nameTamil : subsidy.name,
      displayDescription: language === 'ta' ? subsidy.descriptionTamil : subsidy.description
    }));

    res.json({
      success: true,
      count: subsidies.length,
      data: subsidies
    });
  } catch (error) {
    console.error('Fetch subsidies error:', error);
    res.status(500).json({
      error: 'Failed to fetch subsidies',
      message: error.message
    });
  }
});

/**
 * @route   POST /api/subsidy/recommend
 * @desc    Get AI-powered subsidy recommendations based on farmer profile
 * @access  Public
 */
router.post('/recommend', async (req, res) => {
  try {
    const {
      landSize,
      farmerType,
      crops,
      district,
      hasIrrigation,
      hasElectricity,
      language = 'en',
      landOwnership = 'Owned'
    } = req.body;

    if (!landSize || !farmerType || !crops || !district) {
      return res.status(400).json({
        error: 'Missing required farmer profile information'
      });
    }

    // Prepare farmer profile for AI service
    const farmerProfile = {
      landSize: parseFloat(landSize),
      farmerType,
      crops: Array.isArray(crops) ? crops : [crops],
      district,
      hasIrrigation: hasIrrigation || false,
      hasElectricity: hasElectricity || false,
      landOwnership,
      language
    };

    try {
      // Call AI service for recommendations
      const aiResponse = await axios.post('http://localhost:5002/recommend', {
        farmerProfile
      }, {
        timeout: 10000 // 10 second timeout
      });

      if (aiResponse.data.success) {
        // Enhance AI recommendations with additional subsidy details
        const enhancedRecommendations = aiResponse.data.recommendations.map(rec => {
          const subsidyDetails = subsidyData.subsidies.find(s => s.id === rec.subsidy.id);
          if (subsidyDetails) {
            return {
              ...rec,
              subsidy: {
                ...rec.subsidy,
                documents: subsidyDetails.documents || [],
                applicationUrl: subsidyDetails.applicationUrl || '',
                subsidyPercentage: subsidyDetails.subsidyPercentage,
                frequency: subsidyDetails.frequency,
                priority: subsidyDetails.priority
              }
            };
          }
          return rec;
        });

        return res.json({
          success: true,
          count: enhancedRecommendations.length,
          profile: farmerProfile,
          recommendations: enhancedRecommendations,
          model_used: aiResponse.data.model_used || 'ai',
          ai_powered: true
        });
      }
    } catch (aiError) {
      console.warn('AI service unavailable, falling back to rule-based recommendations:', aiError.message);
    }

    // Fallback to rule-based recommendations if AI service fails
    console.log('Using rule-based recommendation fallback');
    const recommendations = [];
    const cropList = Array.isArray(crops) ? crops : [crops];

    subsidyData.subsidies.forEach(subsidy => {
      let score = 0;
      let reasons = [];

      // Check land size eligibility
      if (subsidy.eligibility.minLandSize <= landSize) {
        score += 20;
      } else {
        return; // Skip this subsidy
      }

      // Check farmer type eligibility
      if (subsidy.eligibility.farmerType.includes(farmerType) ||
          subsidy.eligibility.farmerType.includes('All')) {
        score += 20;
      } else {
        return; // Skip this subsidy
      }

      // Check crop eligibility
      const cropMatch = cropList.some(crop =>
        subsidy.eligibility.crops.includes(crop) ||
        subsidy.eligibility.crops.includes('All')
      );
      if (cropMatch) {
        score += 30;
        reasons.push(language === 'ta'
          ? 'உங்கள் பயிர்களுக்கு பொருத்தமானது'
          : 'Matches your crops');
      }

      // Check district eligibility
      if (subsidy.eligibility.districts.includes(district) ||
          subsidy.eligibility.districts.includes('All')) {
        score += 10;
      }

      // Priority boost
      score += (5 - subsidy.priority) * 5;

      // Category-specific scoring
      if (subsidy.category === 'Irrigation' && !hasIrrigation) {
        score += 15;
        reasons.push(language === 'ta'
          ? 'நீர்ப்பாசன வசதி மேம்பாட்டிற்கு'
          : 'For irrigation improvement');
      }

      if (subsidy.category === 'Energy' && !hasElectricity) {
        score += 15;
        reasons.push(language === 'ta'
          ? 'மின்சார வசதிக்கு'
          : 'For electricity access');
      }

      if (subsidy.category === 'Direct Income Support') {
        score += 10;
        reasons.push(language === 'ta'
          ? 'உறுதியான வருமானம்'
          : 'Guaranteed income');
      }

      if (landSize <= 2 && subsidy.eligibility.farmerType.includes('Small')) {
        score += 10;
        reasons.push(language === 'ta'
          ? 'சிறு விவசாயிகளுக்கு சிறப்பு'
          : 'Special for small farmers');
      }

      recommendations.push({
        subsidy: {
          ...subsidy,
          displayName: language === 'ta' ? subsidy.nameTamil : subsidy.name,
          displayDescription: language === 'ta' ? subsidy.descriptionTamil : subsidy.description
        },
        score,
        reasons,
        matchPercentage: Math.min(score, 100)
      });
    });

    // Sort by score (highest first)
    recommendations.sort((a, b) => b.score - a.score);

    // Return top recommendations
    const topRecommendations = recommendations.slice(0, 8);

    res.json({
      success: true,
      count: topRecommendations.length,
      profile: farmerProfile,
      recommendations: topRecommendations,
      model_used: 'rule_based_fallback',
      ai_powered: false,
      message: 'AI service temporarily unavailable, using rule-based recommendations'
    });

  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({
      error: 'Failed to generate recommendations',
      message: error.message
    });
  }
});

/**
 * @route   POST /api/subsidy/check-eligibility
 * @desc    Check eligibility for a specific subsidy
 * @access  Public
 */
router.post('/check-eligibility', (req, res) => {
  try {
    const { subsidyId, farmerProfile } = req.body;

    if (!subsidyId || !farmerProfile) {
      return res.status(400).json({
        error: 'Missing subsidy ID or farmer profile'
      });
    }

    const subsidy = subsidyData.subsidies.find(s => s.id === subsidyId);

    if (!subsidy) {
      return res.status(404).json({
        error: 'Subsidy not found'
      });
    }

    const eligible = checkEligibility(subsidy, farmerProfile);

    res.json({
      success: true,
      eligible: eligible.isEligible,
      reasons: eligible.reasons,
      missingCriteria: eligible.missingCriteria,
      subsidy: {
        id: subsidy.id,
        name: subsidy.name,
        amount: subsidy.amount
      }
    });

  } catch (error) {
    console.error('Eligibility check error:', error);
    res.status(500).json({
      error: 'Failed to check eligibility',
      message: error.message
    });
  }
});

/**
 * Helper function to check eligibility
 */
function checkEligibility(subsidy, profile) {
  const reasons = [];
  const missingCriteria = [];
  let isEligible = true;

  // Check land size
  if (profile.landSize < subsidy.eligibility.minLandSize) {
    isEligible = false;
    missingCriteria.push(`Minimum land size: ${subsidy.eligibility.minLandSize} acres`);
  } else {
    reasons.push('Meets land size requirement');
  }

  // Check farmer type
  if (!subsidy.eligibility.farmerType.includes(profile.farmerType) &&
      !subsidy.eligibility.farmerType.includes('All')) {
    isEligible = false;
    missingCriteria.push(`Farmer type must be: ${subsidy.eligibility.farmerType.join(' or ')}`);
  } else {
    reasons.push('Meets farmer type requirement');
  }

  // Check land ownership
  if (subsidy.eligibility.landOwnership === 'Owned' && profile.landOwnership !== 'Owned') {
    isEligible = false;
    missingCriteria.push('Must own the land');
  } else {
    reasons.push('Meets land ownership requirement');
  }

  // Check crops
  const crops = Array.isArray(profile.crops) ? profile.crops : [profile.crops];
  const cropMatch = crops.some(crop => 
    subsidy.eligibility.crops.includes(crop) || 
    subsidy.eligibility.crops.includes('All')
  );
  
  if (!cropMatch) {
    isEligible = false;
    missingCriteria.push(`Must grow: ${subsidy.eligibility.crops.join(', ')}`);
  } else {
    reasons.push('Crops match subsidy requirements');
  }

  return { isEligible, reasons, missingCriteria };
}

/**
 * @route   GET /api/subsidy/districts
 * @desc    Get all Tamil Nadu districts
 * @access  Public
 */
router.get('/districts', (req, res) => {
  try {
    const { language = 'en' } = req.query;

    const districts = subsidyData.districts.map(district => ({
      code: district.code,
      name: language === 'ta' ? district.nameTamil : district.name
    }));

    res.json({
      success: true,
      count: districts.length,
      data: districts
    });
  } catch (error) {
    console.error('Fetch districts error:', error);
    res.status(500).json({
      error: 'Failed to fetch districts',
      message: error.message
    });
  }
});

/**
 * @route   GET /api/subsidy/crops
 * @desc    Get all Tamil Nadu crops with MSP rates
 * @access  Public
 */
router.get('/crops', (req, res) => {
  try {
    const { language = 'en' } = req.query;

    const crops = subsidyData.crops.map(crop => ({
      code: crop.code,
      name: language === 'ta' ? crop.nameTamil : crop.name,
      category: crop.category,
      mspRate: crop.mspRate,
      unit: crop.unit,
      season: crop.season
    }));

    res.json({
      success: true,
      count: crops.length,
      data: crops
    });
  } catch (error) {
    console.error('Fetch crops error:', error);
    res.status(500).json({
      error: 'Failed to fetch crops',
      message: error.message
    });
  }
});

/**
 * @route   GET /api/subsidy/category/:category
 * @desc    Get subsidies by category
 * @access  Public
 */
router.get('/category/:category', (req, res) => {
  try {
    const { category } = req.params;
    const { language = 'en' } = req.query;

    const subsidies = subsidyData.subsidies
      .filter(s => s.category.toLowerCase() === category.toLowerCase())
      .map(subsidy => ({
        ...subsidy,
        displayName: language === 'ta' ? subsidy.nameTamil : subsidy.name,
        displayDescription: language === 'ta' ? subsidy.descriptionTamil : subsidy.description
      }));

    res.json({
      success: true,
      category,
      count: subsidies.length,
      data: subsidies
    });
  } catch (error) {
    console.error('Fetch by category error:', error);
    res.status(500).json({
      error: 'Failed to fetch subsidies by category',
      message: error.message
    });
  }
});

module.exports = router;
