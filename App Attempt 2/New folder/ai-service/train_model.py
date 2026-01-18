"""
AI Model Training Script for Agricultural Subsidy Recommendations
================================================================

This script trains machine learning models to recommend agricultural subsidies
based on farmer profiles and historical subsidy data.
"""

import pandas as pd
import numpy as np
import json
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from xgboost import XGBClassifier
import joblib
from datetime import datetime

def load_subsidy_data():
    """Load and preprocess subsidy data"""
    try:
        # Load subsidy data
        with open('../tn-subsidies.json', 'r', encoding='utf-8') as f:
            data = json.load(f)

        subsidies = []
        for subsidy in data['subsidies']:
            # Extract eligibility criteria
            eligibility = subsidy.get('eligibility', {})

            subsidy_record = {
                'id': subsidy['id'],
                'name': subsidy['name'],
                'nameTamil': subsidy.get('nameTamil', subsidy['name']),
                'category': subsidy['category'],
                'amount': subsidy.get('amount', 0),
                'description': subsidy['description'],
                'descriptionTamil': subsidy.get('descriptionTamil', subsidy['description']),
                'minLandSize': eligibility.get('minLandSize', 0),
                'farmerType': ','.join(eligibility.get('farmerType', ['All'])),
                'crops': ','.join(eligibility.get('crops', ['All'])),
                'districts': ','.join(eligibility.get('districts', ['All'])),
                'priority': subsidy.get('priority', 5)
            }
            subsidies.append(subsidy_record)

        return pd.DataFrame(subsidies)

    except Exception as e:
        print(f"Error loading subsidy data: {e}")
        return None

def load_farmer_data():
    """Load farmer profile data for training"""
    try:
        with open('../data/farmers.json', 'r', encoding='utf-8') as f:
            data = json.load(f)

        farmers = []
        for farmer_id, profile in data.items():
            farmer_record = {
                'id': profile['id'],
                'landSize': profile.get('landSize', 0),
                'farmerType': profile.get('farmerType', 'Small'),
                'district': profile.get('district', 'Chennai'),
                'hasIrrigation': profile.get('hasIrrigation', False),
                'hasElectricity': profile.get('hasElectricity', False),
                'landOwnership': profile.get('landOwnership', 'Owned'),
                'primaryCrop': profile.get('crops', ['Paddy'])[0] if profile.get('crops') else 'Paddy'
            }
            farmers.append(farmer_record)

        return pd.DataFrame(farmers)

    except Exception as e:
        print(f"Error loading farmer data: {e}")
        return pd.DataFrame()  # Return empty DataFrame if no farmer data

def generate_training_data(subsidies_df, farmers_df=None):
    """Generate synthetic training data based on subsidy eligibility rules"""
    training_data = []

    # If we have real farmer data, use it
    if farmers_df is not None and not farmers_df.empty:
        base_profiles = farmers_df.to_dict('records')
    else:
        # Generate synthetic farmer profiles
        base_profiles = generate_synthetic_profiles(1000)

    for profile in base_profiles:
        # Determine which subsidies this farmer is eligible for
        eligible_subsidies = []

        for _, subsidy in subsidies_df.iterrows():
            is_eligible = check_eligibility(profile, subsidy)
            if is_eligible:
                eligible_subsidies.append(subsidy['id'])

        # Create training samples
        for subsidy_id in eligible_subsidies:
            training_sample = {
                'landSize': profile['landSize'],
                'farmerType': profile['farmerType'],
                'district': profile['district'],
                'hasIrrigation': profile['hasIrrigation'],
                'hasElectricity': profile['hasElectricity'],
                'landOwnership': profile['landOwnership'],
                'primaryCrop': profile['primaryCrop'],
                'target_subsidy': subsidy_id,
                'eligible': 1
            }
            training_data.append(training_sample)

        # Add some negative samples (ineligible subsidies)
        ineligible_count = min(len(eligible_subsidies), 3)  # Add up to 3 negative samples
        all_subsidy_ids = subsidies_df['id'].tolist()

        for _ in range(ineligible_count):
            ineligible_subsidy = np.random.choice([s for s in all_subsidy_ids if s not in eligible_subsidies])
            training_sample = {
                'landSize': profile['landSize'],
                'farmerType': profile['farmerType'],
                'district': profile['district'],
                'hasIrrigation': profile['hasIrrigation'],
                'hasElectricity': profile['hasElectricity'],
                'landOwnership': profile['landOwnership'],
                'primaryCrop': profile['primaryCrop'],
                'target_subsidy': ineligible_subsidy,
                'eligible': 0
            }
            training_data.append(training_sample)

    return pd.DataFrame(training_data)

def generate_synthetic_profiles(n_samples=1000):
    """Generate synthetic farmer profiles for training"""
    profiles = []

    # Tamil Nadu districts
    districts = [
        'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
        'Tirunelveli', 'Tiruppur', 'Vellore', 'Erode', 'Thoothukkudi'
    ]

    # Common crops in Tamil Nadu
    crops = [
        'Paddy', 'Sugarcane', 'Cotton', 'Groundnut', 'Maize',
        'Banana', 'Coconut', 'Rice', 'Wheat', 'Turmeric'
    ]

    farmer_types = ['Small', 'Marginal', 'Large']
    land_ownership = ['Owned', 'Tenant', 'Leased']

    for _ in range(n_samples):
        farmer_type = np.random.choice(farmer_types, p=[0.6, 0.3, 0.1])  # More small/marginal farmers

        # Land size based on farmer type
        if farmer_type == 'Small':
            land_size = np.random.uniform(0.5, 2.0)
        elif farmer_type == 'Marginal':
            land_size = np.random.uniform(0.1, 1.0)
        else:  # Large
            land_size = np.random.uniform(2.0, 10.0)

        profile = {
            'landSize': round(land_size, 2),
            'farmerType': farmer_type,
            'district': np.random.choice(districts),
            'hasIrrigation': np.random.choice([True, False], p=[0.4, 0.6]),  # 40% have irrigation
            'hasElectricity': np.random.choice([True, False], p=[0.7, 0.3]),  # 70% have electricity
            'landOwnership': np.random.choice(land_ownership, p=[0.8, 0.15, 0.05]),
            'primaryCrop': np.random.choice(crops)
        }
        profiles.append(profile)

    return profiles

def check_eligibility(farmer_profile, subsidy):
    """Check if a farmer is eligible for a subsidy (rule-based)"""
    try:
        # Land size check
        if farmer_profile['landSize'] < subsidy['minLandSize']:
            return False

        # Farmer type check
        subsidy_farmer_types = subsidy['farmerType'].split(',')
        if 'All' not in subsidy_farmer_types and farmer_profile['farmerType'] not in subsidy_farmer_types:
            return False

        # Crop check
        subsidy_crops = subsidy['crops'].split(',')
        if 'All' not in subsidy_crops and farmer_profile['primaryCrop'] not in subsidy_crops:
            return False

        # District check
        subsidy_districts = subsidy['districts'].split(',')
        if 'All' not in subsidy_districts and farmer_profile['district'] not in subsidy_districts:
            return False

        return True

    except Exception as e:
        print(f"Error checking eligibility: {e}")
        return False

def preprocess_data(df):
    """Preprocess training data for model training"""
    # Encode categorical variables
    categorical_cols = ['farmerType', 'district', 'landOwnership', 'primaryCrop']
    label_encoders = {}

    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        label_encoders[col] = le

    # Scale numerical features
    numerical_cols = ['landSize']
    scaler = StandardScaler()
    df[numerical_cols] = scaler.fit_transform(df[numerical_cols])

    return df, scaler, label_encoders

def train_model(X_train, y_train, X_test, y_test):
    """Train and evaluate the recommendation model"""
    print("Training AI recommendation model...")

    # Try XGBoost first (better performance)
    try:
        model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            n_jobs=-1
        )
        model.fit(X_train, y_train)

        # Evaluate
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)

        print(".3f")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))

        return model

    except ImportError:
        print("XGBoost not available, using Random Forest...")
        # Fallback to Random Forest
        model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)

        print(".3f")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))

        return model

def save_model(model, scaler, label_encoders, subsidy_data):
    """Save the trained model and preprocessing objects"""
    # Create models directory
    os.makedirs('models', exist_ok=True)
    os.makedirs('data', exist_ok=True)

    # Save model and preprocessing objects
    joblib.dump(model, 'models/subsidy_recommender.pkl')
    joblib.dump(scaler, 'models/scaler.pkl')
    joblib.dump(label_encoders, 'models/label_encoders.pkl')

    # Save processed subsidy data
    subsidy_data.to_csv('data/processed_subsidies.csv', index=False)

    print("Model and preprocessing objects saved successfully!")

def main():
    """Main training pipeline"""
    print("Starting AI model training for subsidy recommendations...")
    print(f"Training started at: {datetime.now()}")

    # Load enhanced training data instead of generating from scratch
    print("Loading enhanced training data...")
    training_df = load_enhanced_training_data()
    if training_df is None or training_df.empty:
        print("No enhanced training data found. Generating from scratch...")
        # Fallback to original method
        subsidies_df = load_subsidy_data()
        if subsidies_df is None or subsidies_df.empty:
            print("Failed to load subsidy data. Exiting.")
            return

        farmers_df = load_farmer_data()
        training_df = generate_training_data(subsidies_df, farmers_df)

    print(f"Loaded {len(training_df)} training samples")

    if training_df.empty:
        print("No training data available. Exiting.")
        return

    # Prepare features and target
    feature_cols = ['landSize', 'farmerType', 'district', 'hasIrrigation', 'hasElectricity', 'landOwnership', 'primaryCrop']
    X = training_df[feature_cols]
    y = training_df['target_subsidy']

    # Encode target variable (subsidy IDs)
    target_encoder = LabelEncoder()
    y_encoded = target_encoder.fit_transform(y)

    # Split data (without stratification if we have few samples)
    try:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
        )
    except ValueError:
        # Fallback without stratification
        print("Warning: Using non-stratified split due to insufficient samples per class")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=0.2, random_state=42
        )

    # Preprocess data
    print("Preprocessing data...")
    X_train_processed, scaler, label_encoders = preprocess_data(X_train.copy())
    X_test_processed, _, _ = preprocess_data(X_test.copy())

    # Train model
    model = train_model(X_train_processed, y_train, X_test_processed, y_test)

    # Load subsidy data for saving
    subsidies_df = load_subsidy_data()
    if subsidies_df is None:
        subsidies_df = pd.DataFrame()  # Empty dataframe as fallback

    # Save model and preprocessing objects
    print("Saving model...")
    save_model(model, scaler, label_encoders, subsidies_df)

    # Save target encoder for future use
    joblib.dump(target_encoder, 'models/target_encoder.pkl')

    print(f"Training completed at: {datetime.now()}")
    print("AI model training completed successfully!")

def load_enhanced_training_data():
    """Load the enhanced training data generated by data_utils.py"""
    try:
        return pd.read_csv('data/enhanced_training_data.csv')
    except FileNotFoundError:
        return None

if __name__ == '__main__':
    main()