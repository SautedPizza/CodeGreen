"""
AI-Powered Agricultural Subsidy Recommendation Service
=====================================================

This service provides intelligent subsidy recommendations using machine learning
algorithms trained on farmer profiles and subsidy data.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import os
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load the trained model and preprocessing objects
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models')
DATA_PATH = os.path.join(os.path.dirname(__file__), 'data')

def load_model():
    """Load the trained recommendation model"""
    try:
        model = joblib.load(os.path.join(MODEL_PATH, 'subsidy_recommender.pkl'))
        scaler = joblib.load(os.path.join(MODEL_PATH, 'scaler.pkl'))
        label_encoders = joblib.load(os.path.join(MODEL_PATH, 'label_encoders.pkl'))
        subsidy_data = pd.read_csv(os.path.join(DATA_PATH, 'processed_subsidies.csv'))
        return model, scaler, label_encoders, subsidy_data
    except Exception as e:
        print(f"Error loading model: {e}")
        return None, None, None, None

model, scaler, label_encoders, subsidy_data = load_model()

def preprocess_farmer_profile(farmer_profile):
    """Preprocess farmer profile for model prediction"""
    if not all([scaler, label_encoders]):
        return None

    try:
        # Extract features
        features = {
            'landSize': farmer_profile.get('landSize', 0),
            'farmerType': farmer_profile.get('farmerType', 'Small'),
            'district': farmer_profile.get('district', 'Chennai'),
            'hasIrrigation': 1 if farmer_profile.get('hasIrrigation', False) else 0,
            'hasElectricity': 1 if farmer_profile.get('hasElectricity', False) else 0,
            'landOwnership': farmer_profile.get('landOwnership', 'Owned')
        }

        # Handle crops (take first crop if multiple)
        crops = farmer_profile.get('crops', [])
        features['primaryCrop'] = crops[0] if crops else 'Paddy'

        # Convert to DataFrame
        df = pd.DataFrame([features])

        # Encode categorical variables
        categorical_cols = ['farmerType', 'district', 'landOwnership', 'primaryCrop']
        for col in categorical_cols:
            if col in label_encoders:
                df[col] = label_encoders[col].transform(df[col])

        # Scale numerical features
        numerical_cols = ['landSize']
        df[numerical_cols] = scaler.transform(df[numerical_cols])

        return df

    except Exception as e:
        print(f"Error preprocessing profile: {e}")
        return None

def get_recommendations(farmer_profile, top_n=8):
    """Get subsidy recommendations for a farmer profile"""
    if not all([model, subsidy_data is not None]):
        # Fallback to rule-based if model not available
        return get_rule_based_recommendations(farmer_profile, top_n)

    try:
        # Preprocess the farmer profile
        processed_data = preprocess_farmer_profile(farmer_profile)
        if processed_data is None:
            return get_rule_based_recommendations(farmer_profile, top_n)

        # Get predictions for all subsidies
        predictions = model.predict_proba(processed_data)[0]

        # Create recommendations list
        recommendations = []
        for idx, subsidy_row in subsidy_data.iterrows():
            if idx < len(predictions):
                score = predictions[idx] * 100  # Convert to percentage

                # Generate reasons based on profile matching
                reasons = generate_reasons(farmer_profile, subsidy_row)

                recommendations.append({
                    'subsidy': {
                        'id': subsidy_row['id'],
                        'name': subsidy_row['name'],
                        'nameTamil': subsidy_row.get('nameTamil', subsidy_row['name']),
                        'category': subsidy_row['category'],
                        'amount': subsidy_row['amount'],
                        'description': subsidy_row['description'],
                        'descriptionTamil': subsidy_row.get('descriptionTamil', subsidy_row['description'])
                    },
                    'score': float(score),
                    'reasons': reasons,
                    'matchPercentage': min(float(score), 100.0)
                })

        # Sort by score and return top recommendations
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        return recommendations[:top_n]

    except Exception as e:
        print(f"Error getting recommendations: {e}")
        return get_rule_based_recommendations(farmer_profile, top_n)

def generate_reasons(farmer_profile, subsidy_row):
    """Generate personalized reasons for recommendation"""
    reasons = []
    language = farmer_profile.get('language', 'en')

    # Land size matching
    if farmer_profile.get('landSize', 0) >= subsidy_row.get('minLandSize', 0):
        reasons.append("Suitable for your land size" if language == 'en' else "உங்கள் நில அளவுக்கு ஏற்றது")

    # Farmer type matching
    if subsidy_row.get('farmerType', '').lower() in farmer_profile.get('farmerType', '').lower() or subsidy_row.get('farmerType') == 'All':
        reasons.append("Matches your farmer category" if language == 'en' else "உங்கள் விவசாயி வகுப்புக்கு பொருத்தம்")

    # Crop matching
    farmer_crops = farmer_profile.get('crops', [])
    subsidy_crops = subsidy_row.get('crops', '').split(',') if isinstance(subsidy_row.get('crops'), str) else []
    if any(crop in subsidy_crops for crop in farmer_crops) or 'All' in subsidy_crops:
        reasons.append("Suitable for your crops" if language == 'en' else "உங்கள் பயிர்களுக்கு ஏற்றது")

    # Infrastructure needs
    if subsidy_row.get('category') == 'Irrigation' and not farmer_profile.get('hasIrrigation', False):
        reasons.append("Helps improve irrigation" if language == 'en' else "நீர்ப்பாசனத்தை மேம்படுத்த உதவும்")
    elif subsidy_row.get('category') == 'Energy' and not farmer_profile.get('hasElectricity', False):
        reasons.append("Supports energy access" if language == 'en' else "ஆற்றல் அணுகலை ஆதரிக்கும்")

    return reasons if reasons else ["AI-recommended subsidy" if language == 'en' else "AI பரிந்துரைக்கப்பட்ட மானியம்"]

def get_rule_based_recommendations(farmer_profile, top_n=8):
    """Fallback rule-based recommendations"""
    # This is a simplified version of the original rule-based system
    recommendations = []

    # Mock subsidy data for fallback
    mock_subsidies = [
        {
            'id': 'tn-sub-001',
            'name': 'PM-KISAN',
            'nameTamil': 'பிரதம மந்திரி கிசான் சம்மன் நிதி',
            'category': 'Direct Income Support',
            'amount': 6000,
            'description': 'Direct income support',
            'descriptionTamil': 'நேரடி வருமான ஆதரவு',
            'minLandSize': 0,
            'farmerType': 'All',
            'crops': 'All'
        },
        {
            'id': 'tn-sub-002',
            'name': 'Micro Irrigation Subsidy',
            'nameTamil': 'நுண்ணீர்ப் பாசன மானியம்',
            'category': 'Irrigation',
            'amount': 50000,
            'description': 'Irrigation subsidy',
            'descriptionTamil': 'நீர்ப்பாசன மானியம்',
            'minLandSize': 0.5,
            'farmerType': 'Small,Marginal',
            'crops': 'All'
        }
    ]

    for subsidy in mock_subsidies:
        score = 50  # Default score
        reasons = ["Basic recommendation" if farmer_profile.get('language') == 'en' else "அடிப்படை பரிந்துரை"]

        recommendations.append({
            'subsidy': subsidy,
            'score': score,
            'reasons': reasons,
            'matchPercentage': score
        })

    return recommendations[:top_n]

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/recommend', methods=['POST'])
def recommend():
    """Get subsidy recommendations for a farmer profile"""
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No data provided'}), 400

        farmer_profile = data.get('farmerProfile', {})
        if not farmer_profile:
            return jsonify({'error': 'Farmer profile required'}), 400

        recommendations = get_recommendations(farmer_profile)

        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'model_used': 'ai' if model is not None else 'rule_based',
            'timestamp': datetime.now().isoformat()
        })

    except Exception as e:
        print(f"Recommendation error: {e}")
        return jsonify({
            'error': 'Failed to generate recommendations',
            'message': str(e)
        }), 500

@app.route('/train', methods=['POST'])
def train_model():
    """Trigger model retraining (admin endpoint)"""
    try:
        # This would trigger the training script
        # For now, return a placeholder response
        return jsonify({
            'success': True,
            'message': 'Model training initiated',
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'error': 'Training failed',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5002))
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)