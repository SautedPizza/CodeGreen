"""
Test script for AI Recommendation Service
"""

import requests
import json

def test_ai_service():
    """Test the AI recommendation service"""

    # Test health endpoint
    try:
        response = requests.get('http://localhost:5001/health')
        print("Health check response:", response.json())
    except Exception as e:
        print("Health check failed:", e)
        return

    # Test recommendation endpoint
    test_profile = {
        "landSize": 2.5,
        "farmerType": "Small",
        "crops": ["Paddy", "Sugarcane"],
        "district": "Coimbatore",
        "hasIrrigation": False,
        "hasElectricity": True,
        "landOwnership": "Owned",
        "language": "en"
    }

    try:
        response = requests.post(
            'http://localhost:5001/recommend',
            json={"farmerProfile": test_profile},
            timeout=10
        )
        print("Recommendation response:", json.dumps(response.json(), indent=2))
    except Exception as e:
        print("Recommendation test failed:", e)

if __name__ == '__main__':
    test_ai_service()