# Tamil Nadu Agricultural Platform

A comprehensive blockchain-powered agricultural platform for Tamil Nadu farmers with AI-driven subsidy recommendations and transparent supply chain tracking.

## 🌾 Features

### 1. Blockchain Supply Chain Tracker
- Register produce batches on blockchain with unique IDs
- Generate QR codes for easy tracking
- Transparent pricing from farm to consumer
- Smart contract escrow payments with MSP enforcement
- Complete supply chain visibility

### 2. AI-Powered Subsidy Recommender
- Intelligent subsidy recommendations based on farmer profile
- Eligibility checking for Tamil Nadu government schemes
- Application tracking
- Full Tamil and English language support

## 🛠️ Technology Stack

- **Frontend**: React.js 18 with Material-UI
- **Backend**: Node.js + Express
- **Blockchain**: Ethereum with Hardhat (Solidity)
- **Database**: PostgreSQL (with in-memory fallback)
- **Languages**: Tamil & English with i18n support

## 📋 Prerequisites

- Node.js >= 16.0.0
- npm or yarn
- PostgreSQL (optional, can work without it)
- MetaMask or similar Web3 wallet (for blockchain features)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
cd agriculture-platform

# Install all dependencies
cd backend && npm install
cd ../frontend && npm install
cd ../smart-contracts && npm install
cd ..
```

### 2. Configure Environment

```bash
# Backend configuration
cd backend
cp .env.example .env

# Edit .env and update values as needed
# Default values work for local development
```

### 3. Setup Database (Optional)

If you want to use PostgreSQL:

```bash
# Create database
psql -U postgres
CREATE DATABASE tn_agriculture;
\q

# Run schema
psql -U postgres -d tn_agriculture -f database/schema.sql
```

The platform will work without a database using in-memory storage for development.

### 4. Deploy Smart Contracts (Optional)

For full blockchain functionality:

```bash
# Terminal 1: Start local blockchain
cd smart-contracts
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# Copy the contract address from output
# Update backend/.env with: CONTRACT_ADDRESS=<address>

# Copy ABI to backend
cp artifacts/contracts/AgriEscrow.sol/AgriEscrow.json ../backend/contracts/
```

The platform will work without blockchain using simulated mode for development.

### 5. Start Backend Server

```bash
cd backend
npm run dev

# Server starts on http://localhost:5000
```

### 6. Start Frontend

```bash
cd frontend
npm start

# Application opens at http://localhost:3000
```

## 📱 Usage Guide

### For Farmers

1. **Register Profile**
   - Navigate to Profile page
   - Fill in personal and farming details
   - Select district, land size, crops
   - Save profile

2. **Get Subsidy Recommendations**
   - Go to Subsidy Portal
   - Click "Get Recommendations"
   - View AI-powered subsidy matches
   - Check eligibility criteria
   - Apply directly through provided links

3. **Register Produce Batch**
   - Navigate to Blockchain Tracker
   - Fill in crop details (type, quantity, price)
   - System validates against MSP
   - Generate unique QR code
   - Download QR for tracking

### For Buyers/Distributors

1. **Scan QR Code**
   - Scan batch QR code
   - View complete supply chain history
   - See farmer details and pricing
   - Initiate escrow payment

2. **Escrow Payments**
   - Payment held in smart contract
   - Released upon delivery confirmation
   - MSP automatically enforced

## 🗂️ Project Structure

```
agriculture-platform/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Blockchain/  # Batch registration, QR scanner
│   │   │   ├── Subsidy/     # Subsidy recommender
│   │   │   └── Common/      # Navigation, language switcher
│   │   ├── pages/           # Home, BlockchainTracker, SubsidyPortal
│   │   ├── i18n/            # Tamil & English translations
│   │   └── App.js
│   └── package.json
│
├── backend/                  # Node.js API
│   ├── routes/
│   │   ├── blockchain.js    # Batch registration, MSP validation
│   │   ├── subsidy.js       # AI recommendations
│   │   └── farmer.js        # Farmer profile management
│   ├── data/
│   │   └── tn-subsidies.json # Tamil Nadu subsidy data
│   ├── services/            # Business logic
│   └── server.js
│
├── smart-contracts/          # Solidity contracts
│   ├── contracts/
│   │   └── AgriEscrow.sol   # Main supply chain contract
│   ├── scripts/
│   │   └── deploy.js        # Deployment script
│   └── hardhat.config.js
│
└── database/
    └── schema.sql           # PostgreSQL schema
```

## 🔑 Key Components

### Smart Contract (AgriEscrow.sol)

Features:
- Batch registration with MSP validation
- Escrow payment handling
- Supply chain tracking
- MSP enforcement via smart contracts
- Payment release on delivery confirmation

### Subsidy Recommender

AI-powered matching based on:
- Farmer type (Small/Marginal/Large)
- Land size and ownership
- Crops grown
- District location
- Infrastructure (irrigation, electricity)
- Subsidy category relevance

Scoring algorithm considers:
- Land size eligibility (20 points)
- Farmer type match (20 points)
- Crop compatibility (30 points)
- District eligibility (10 points)
- Priority level (0-20 points)
- Special bonuses (15 points each for irrigation/energy)

### Blockchain Integration

MSP Validation:
```javascript
// Automatically validates price against MSP
const mspRate = crop.mspRate;
if (offeredPrice < mspRate) {
  // Transaction blocked
  throw new Error("Price below MSP");
}
```

Smart Contract Enforcement:
```solidity
// MSP validation in smart contract
require(_pricePerUnit >= _mspRate, "Price cannot be below MSP");
```

## 🌐 Tamil Nadu Data

### Supported Districts (15)
Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem, Tirunelveli, Thanjavur, Vellore, Erode, Tiruppur, Kanchipuram, Cuddalore, Dindigul, Karur, Namakkal

### Major Crops (10)
Paddy, Sugarcane, Cotton, Groundnut, Mango, Coconut, Banana, Turmeric, Maize, Onion

### Subsidy Schemes (8)
1. PM-KISAN - ₹6,000 annual
2. Micro Irrigation - Up to ₹50,000
3. Crop Insurance (PMFBY) - Premium based
4. Solar Pump - Up to ₹3,00,000
5. Kisan Credit Card - Up to ₹3,00,000 credit
6. Organic Farming - ₹20,000 annual
7. Agricultural Machinery - Up to ₹1,00,000
8. Horticulture Development - Up to ₹75,000

## 🔄 API Endpoints

### Blockchain Routes (`/api/blockchain`)
- `POST /register-batch` - Register new batch
- `GET /batch/:batchId` - Get batch details
- `POST /escrow-payment` - Escrow payment
- `POST /release-payment` - Release payment
- `GET /transactions/:batchId` - Get transaction history
- `POST /validate-msp` - Validate MSP compliance

### Subsidy Routes (`/api/subsidy`)
- `GET /all` - Get all subsidies
- `POST /recommend` - Get AI recommendations
- `POST /check-eligibility` - Check eligibility
- `GET /districts` - Get all districts
- `GET /crops` - Get all crops with MSP
- `GET /category/:category` - Get subsidies by category

### Farmer Routes (`/api/farmer`)
- `POST /register` - Register farmer
- `GET /:aadhaar` - Get farmer profile
- `PUT /:aadhaar` - Update farmer profile
- `GET /district/:district` - Get farmers by district
- `GET /stats/overview` - Get statistics

## 🎨 Design Features

### Tamil-Friendly UI
- Large, clear buttons for rural users
- Green/orange agricultural color scheme
- Tamil font support (Noto Sans Tamil)
- Language toggle (English ⇄ Tamil)
- Farmer-friendly icons and visuals

### Responsive Design
- Works on mobile, tablet, and desktop
- Touch-friendly controls
- Offline-capable (PWA ready)
- Progressive enhancement

## 🔐 Security Features

- MSP enforcement prevents below-cost transactions
- Blockchain immutability for supply chain
- Escrow payments for buyer protection
- Smart contract validation
- Secure data handling

## 📈 Future Enhancements

1. **Offline Capability**
   - Service Worker implementation
   - Local data synchronization
   - Offline batch registration

2. **Mobile Apps**
   - React Native apps for iOS/Android
   - QR code scanning with camera
   - Push notifications

3. **Advanced Features**
   - Weather integration
   - Market price predictions
   - Crop disease detection with ML
   - Farmer community forum

4. **Integration**
   - Government subsidy portals
   - Bank account verification
   - Aadhaar authentication
   - Payment gateway integration

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Smart contract tests
cd smart-contracts
npx hardhat test
```

## 📦 Deployment

### Backend Deployment (Heroku example)

```bash
cd backend
heroku create tn-agriculture-api
git push heroku main
heroku config:set NODE_ENV=production
```

### Frontend Deployment (Vercel example)

```bash
cd frontend
vercel deploy --prod
```

### Smart Contract Deployment (Testnet)

```bash
cd smart-contracts
# Update hardhat.config.js with testnet details
npx hardhat run scripts/deploy.js --network sepolia
```

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@tn-agriculture.in

## 🙏 Acknowledgments

- Tamil Nadu Government for subsidy data
- Anthropic for AI capabilities
- Ethereum Foundation for blockchain infrastructure
- Material-UI for React components

---

**Built with ❤️ for Tamil Nadu Farmers**

Version: 1.0.0 | Last Updated: January 2026
