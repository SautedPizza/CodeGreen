"""
Data Preprocessing Utilities for AI Subsidy Recommendations
==========================================================

This module contains utilities for preprocessing and managing training data
for the agricultural subsidy recommendation system.
"""

import pandas as pd
import numpy as np
import json
import os
from sklearn.preprocessing import LabelEncoder, StandardScaler
import joblib

def create_enhanced_training_data():
    """Create enhanced training data with more realistic scenarios"""

    # Load existing subsidy data
    with open('../tn-subsidies.json', 'r', encoding='utf-8') as f:
        subsidy_data = json.load(f)

    # Tamil Nadu districts
    districts = [
        'Ariyalur', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
        'Dindigul', 'Erode', 'Kancheepuram', 'Kanyakumari', 'Karur',
        'Krishnagiri', 'Madurai', 'Nagapattinam', 'Namakkal', 'Perambalur',
        'Pudukkottai', 'Ramanathapuram', 'Salem', 'Sivaganga', 'Thanjavur',
        'Theni', 'Thoothukkudi', 'Tiruchirappalli', 'Tirunelveli', 'Tiruppur',
        'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram',
        'Virudhunagar'
    ]

    # Common crops in Tamil Nadu with seasonal preferences
    crops = [
        'Paddy', 'Sugarcane', 'Cotton', 'Groundnut', 'Maize',
        'Banana', 'Coconut', 'Rice', 'Wheat', 'Turmeric', 'Chilli',
        'Onion', 'Tomato', 'Brinjal', 'Bhendi', 'Drumstick', 'Mango',
        'Guava', 'Jackfruit', 'Cashew', 'Tamarind', 'Tea', 'Coffee'
    ]

    farmer_types = ['Marginal', 'Small', 'Large']
    land_ownership = ['Owned', 'Tenant', 'Leased']

    training_samples = []

    # Generate diverse farmer profiles
    for _ in range(5000):  # Generate 5000 samples
        farmer_type = np.random.choice(farmer_types, p=[0.4, 0.4, 0.2])

        # Land size based on farmer type (more realistic distribution)
        if farmer_type == 'Marginal':
            land_size = np.random.uniform(0.01, 1.0)  # 0.01 to 1 acre
        elif farmer_type == 'Small':
            land_size = np.random.uniform(1.0, 2.5)   # 1 to 2.5 acres
        else:  # Large
            land_size = np.random.uniform(2.5, 50.0)  # 2.5 to 50 acres

        # District-based characteristics
        district = np.random.choice(districts)

        # Irrigation availability varies by district and land size
        irrigation_prob = 0.3 if land_size < 2 else 0.6  # Smaller farms less likely to have irrigation
        has_irrigation = np.random.choice([True, False], p=[irrigation_prob, 1-irrigation_prob])

        # Electricity access (generally good in Tamil Nadu)
        electricity_prob = 0.85 if district in ['Chennai', 'Coimbatore', 'Madurai'] else 0.75
        has_electricity = np.random.choice([True, False], p=[electricity_prob, 1-electricity_prob])

        # Land ownership
        ownership = np.random.choice(land_ownership, p=[0.75, 0.2, 0.05])

        # Crop selection (equal probability for simplicity)
        crop_weights = [1/len(crops)] * len(crops)
        primary_crop = np.random.choice(crops, p=crop_weights)

        farmer_profile = {
            'landSize': round(land_size, 2),
            'farmerType': farmer_type,
            'district': district,
            'hasIrrigation': has_irrigation,
            'hasElectricity': has_electricity,
            'landOwnership': ownership,
            'primaryCrop': primary_crop
        }

        # Determine eligible subsidies for this profile
        eligible_subsidies = []
        for subsidy in subsidy_data['subsidies']:
            if is_eligible_for_subsidy(farmer_profile, subsidy):
                eligible_subsidies.append(subsidy['id'])

        # Create positive training samples (eligible subsidies)
        for subsidy_id in eligible_subsidies[:5]:  # Limit to top 5 to avoid imbalance
            sample = farmer_profile.copy()
            sample['target_subsidy'] = subsidy_id
            sample['eligible'] = 1
            training_samples.append(sample)

        # Create negative samples (random ineligible subsidies)
        all_subsidy_ids = [s['id'] for s in subsidy_data['subsidies']]
        ineligible_subsidies = [s for s in all_subsidy_ids if s not in eligible_subsidies]

        if ineligible_subsidies:
            n_negative = min(3, len(ineligible_subsidies))  # Up to 3 negative samples
            selected_negative = np.random.choice(ineligible_subsidies, n_negative, replace=False)

            for subsidy_id in selected_negative:
                sample = farmer_profile.copy()
                sample['target_subsidy'] = subsidy_id
                sample['eligible'] = 0
                training_samples.append(sample)

    # Convert to DataFrame
    df = pd.DataFrame(training_samples)

    # Add some noise and variations to make the model more robust
    df = add_data_augmentation(df)

    return df

def is_eligible_for_subsidy(farmer_profile, subsidy):
    """Enhanced eligibility checking"""
    try:
        eligibility = subsidy.get('eligibility', {})

        # Land size check
        min_land = eligibility.get('minLandSize', 0)
        if farmer_profile['landSize'] < min_land:
            return False

        # Farmer type check
        farmer_types = eligibility.get('farmerType', ['All'])
        if 'All' not in farmer_types and farmer_profile['farmerType'] not in farmer_types:
            return False

        # Crop check
        crops = eligibility.get('crops', ['All'])
        if 'All' not in crops and farmer_profile['primaryCrop'] not in crops:
            return False

        # District check
        districts = eligibility.get('districts', ['All'])
        if 'All' not in districts and farmer_profile['district'] not in districts:
            return False

        # Additional logic for specific subsidy types
        if subsidy['category'] == 'Irrigation' and farmer_profile['hasIrrigation']:
            # Reduce priority for farmers who already have irrigation
            return np.random.choice([True, False], p=[0.3, 0.7])

        if subsidy['category'] == 'Energy' and farmer_profile['hasElectricity']:
            # Reduce priority for farmers who already have electricity
            return np.random.choice([True, False], p=[0.2, 0.8])

        return True

    except Exception as e:
        print(f"Error checking eligibility for subsidy {subsidy['id']}: {e}")
        return False

def add_data_augmentation(df):
    """Add data augmentation to make the model more robust"""
    augmented_samples = []

    for _, row in df.iterrows():
        # Add slight variations to land size
        for _ in range(2):  # Create 2 variations per sample
            variation = row.copy()
            # Add small random noise to land size (±10%)
            noise = np.random.uniform(-0.1, 0.1)
            variation['landSize'] = max(0.01, variation['landSize'] * (1 + noise))
            variation['landSize'] = round(variation['landSize'], 2)
            augmented_samples.append(variation)

    augmented_df = pd.DataFrame(augmented_samples)
    return pd.concat([df, augmented_df], ignore_index=True)

def save_processed_data(df, filename='enhanced_training_data.csv'):
    """Save processed training data"""
    os.makedirs('data', exist_ok=True)
    df.to_csv(f'data/{filename}', index=False)
    print(f"Saved {len(df)} training samples to data/{filename}")

def load_processed_data(filename='enhanced_training_data.csv'):
    """Load processed training data"""
    filepath = f'data/{filename}'
    if os.path.exists(filepath):
        return pd.read_csv(filepath)
    return None

if __name__ == '__main__':
    print("Creating enhanced training data...")
    training_data = create_enhanced_training_data()
    save_processed_data(training_data)
    print(f"Created {len(training_data)} training samples")