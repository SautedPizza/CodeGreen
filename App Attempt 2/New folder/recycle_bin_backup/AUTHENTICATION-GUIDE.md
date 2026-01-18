# Authentication System Guide

## 🔐 Complete Sign Up / Sign In System

Your Tamil Nadu Agricultural Platform now has a complete authentication system with three user types:
1. **Farmers** - Register produce and manage batches
2. **Retailers** - Purchase produce from farmers
3. **Consumers** - Scan QR codes and track supply chain

---

## 📋 New Features Added

### 1. Sign Up Page (`/signup`)
- **Role Selection**: Choose between Farmer, Retailer, or Consumer
- **Dynamic Forms**: Form fields change based on selected role
- **Validation**: Complete input validation for all fields
- **Tamil Support**: Full bilingual interface

**Farmer Fields:**
- Name, Email, Mobile, Password
- Aadhaar Number (12 digits)
- District selection
- Land Size (acres)
- Farmer Type (Small/Marginal/Large)

**Retailer Fields:**
- Name, Email, Mobile, Password
- Business Name
- GST Number (optional)
- Business Address

**Consumer Fields:**
- Name, Email, Mobile, Password
- Address (optional)

### 2. Sign In Page (`/signin`)
- **Tab-Based Login**: Switch between user types with tabs
- **Role-Specific UI**: Different colors for each user type
- **Demo Accounts**: Pre-configured demo accounts for testing
- **Remember Token**: JWT token stored in localStorage

### 3. QR Scanner Page (`/scanner`)
- **Batch Tracking**: Enter Batch ID to view complete details
- **Supply Chain History**: Timeline of all transactions
- **Farmer & Buyer Info**: View verified blockchain addresses
- **Trust Badge**: Blockchain verification indicator

### 4. Authentication Context
- **User Session Management**: Persistent login across page reloads
- **Protected Routes**: Role-based access control
- **JWT Token**: Secure authentication with 7-day expiry

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Backend - Install JWT and bcrypt
cd backend
npm install

# If needed, install specific packages:
npm install jsonwebtoken bcryptjs

# Frontend - No new dependencies needed
cd ../frontend
npm install
```

### 2. Start the Application

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start
```

### 3. Test the Authentication

The application will open at `http://localhost:3000`

---

## 🎯 Testing Guide

### Demo Accounts (Pre-configured)

**Farmer Account:**
- Email: `farmer@demo.com`
- Password: `demo123`
- Type: Farmer

**Retailer Account:**
- Email: `retailer@demo.com`
- Password: `demo123`
- Type: Retailer

**Consumer Account:**
- Email: `consumer@demo.com`
- Password: `demo123`
- Type: Consumer

### Test Workflow

#### As a Farmer:
1. Click "Sign In" in navigation
2. Select "Farmer" tab
3. Enter: `farmer@demo.com` / `demo123`
4. Click "Sign In"
5. Navigate to "Blockchain Tracker"
6. Register a new batch
7. Download QR code

#### As a Retailer:
1. Sign in with retailer account
2. Navigate to "Blockchain Tracker"
3. View available batches
4. Initiate purchase

#### As a Consumer:
1. Sign in with consumer account
2. Navigate to "Scanner"
3. Enter batch ID from farmer's QR code
4. View complete supply chain details

---

## 🔑 API Endpoints

### Authentication Routes

#### POST `/api/auth/signup`
Register a new user

**Request Body:**
```json
{
  "name": "John Farmer",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "secure123",
  "userType": "farmer",
  // Farmer specific
  "aadhaar": "123456789012",
  "district": "Coimbatore",
  "landSize": 2.5,
  "farmerType": "Small"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "farmer-1704488400000",
      "name": "John Farmer",
      "email": "john@example.com",
      "userType": "farmer",
      "district": "Coimbatore",
      "landSize": 2.5,
      "farmerType": "Small"
    }
  }
}
```

#### POST `/api/auth/signin`
Authenticate user

**Request Body:**
```json
{
  "email": "farmer@demo.com",
  "password": "demo123",
  "userType": "farmer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Sign in successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "farmer-123",
      "name": "Demo Farmer",
      "email": "farmer@demo.com",
      "userType": "farmer"
    }
  }
}
```

#### GET `/api/auth/verify`
Verify JWT token (requires Authorization header)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "farmer-123",
      "name": "Demo Farmer",
      "email": "farmer@demo.com",
      "userType": "farmer"
    }
  }
}
```

#### POST `/api/auth/signout`
Sign out user (requires Authorization header)

---

## 🎨 User Interface

### Navigation Bar Updates
- **Not Authenticated**: Shows "Sign In" and "Sign Up" buttons
- **Authenticated**: Shows user avatar with dropdown menu
  - User name and email
  - User type badge (Farmer/Retailer/Consumer)
  - Profile link
  - Sign out option

### Color Coding by User Type
- **Farmer**: Green (#2e7d32) - Agricultural theme
- **Retailer**: Orange (#ff6f00) - Business theme
- **Consumer**: Blue (#1976d2) - Trust theme

---

## 🔒 Security Features

### JWT Authentication
- **Token Generation**: 7-day expiry
- **Secure Storage**: localStorage with automatic cleanup
- **Authorization Header**: Bearer token in all protected requests

### Password Security
- **Hashing**: bcrypt with salt rounds (10)
- **Minimum Length**: 6 characters
- **No Plain Text**: Passwords never stored in plain text

### Input Validation
- **Email Format**: Valid email required
- **Mobile**: 10-digit validation
- **Aadhaar**: 12-digit validation for farmers
- **Required Fields**: All mandatory fields validated

---

## 📱 Pages Overview

### 1. Sign Up (`/signup`)
**Route**: `/signup`
**Access**: Public
**Features**:
- Three user type selection cards
- Dynamic form fields based on role
- Real-time validation
- Password visibility toggle
- Tamil/English support

### 2. Sign In (`/signin`)
**Route**: `/signin`
**Access**: Public
**Features**:
- Tab-based user type selection
- Demo account credentials displayed
- Forgot password link
- Redirect to appropriate dashboard

### 3. QR Scanner (`/scanner`)
**Route**: `/scanner`
**Access**: Public (but best for consumers)
**Features**:
- Batch ID search
- Complete batch details display
- Farmer and buyer information
- Supply chain timeline
- Blockchain verification badge

### 4. Home (`/`)
**Route**: `/`
**Access**: Public
**Features**:
- Platform overview
- Feature highlights
- Call-to-action buttons
- Changed CTAs based on auth state

---

## 🛡️ Protected Routes (Optional Implementation)

If you want to add route protection, here's how:

### Create ProtectedRoute Component

```javascript
// frontend/src/components/Common/ProtectedRoute.js
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedTypes }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (allowedTypes && !allowedTypes.includes(user.userType)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
```

### Use in App.js

```javascript
<Route 
  path="/blockchain" 
  element={
    <ProtectedRoute allowedTypes={['farmer', 'retailer']}>
      <BlockchainTracker />
    </ProtectedRoute>
  } 
/>
```

---

## 📊 Database Schema Update (Optional)

If using PostgreSQL, add users table:

```sql
-- Add to database/schema.sql

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile VARCHAR(10) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    user_type VARCHAR(50) NOT NULL CHECK (user_type IN ('farmer', 'retailer', 'consumer')),
    
    -- Farmer specific
    aadhaar VARCHAR(12),
    district VARCHAR(100),
    land_size DECIMAL(10, 2),
    farmer_type VARCHAR(50),
    
    -- Retailer specific
    business_name VARCHAR(255),
    gst_number VARCHAR(50),
    business_address TEXT,
    
    -- Consumer specific
    address TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_type ON users(user_type);
```

---

## 🔧 Configuration

### Environment Variables

Add to `backend/.env`:

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=7d

# Add to existing config
```

### Security Best Practices

1. **Production JWT Secret**: Use a strong, random secret
   ```bash
   # Generate secure secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

2. **HTTPS**: Always use HTTPS in production

3. **Token Refresh**: Implement refresh tokens for longer sessions

4. **Rate Limiting**: Add rate limiting to prevent brute force

---

## 🎯 User Flows

### Farmer Flow
1. Sign Up → Fill farmer details → Dashboard
2. Navigate to Blockchain Tracker
3. Register batch with crop details
4. Download QR code
5. Share QR with buyers/consumers

### Retailer Flow
1. Sign Up → Fill business details → Dashboard
2. Browse available batches
3. Initiate purchase with escrow
4. Receive produce and confirm delivery
5. Payment released to farmer

### Consumer Flow
1. Sign Up → Quick registration → Dashboard
2. Navigate to Scanner
3. Scan/Enter batch ID from produce
4. View complete supply chain
5. Verify authenticity and quality

---

## 🚀 Next Steps

### Recommended Enhancements

1. **Email Verification**
   - Send verification email on signup
   - Verify email before full access

2. **Password Reset**
   - Forgot password functionality
   - Email-based password reset

3. **Profile Management**
   - Edit profile information
   - Change password
   - Upload profile picture

4. **Two-Factor Authentication**
   - SMS-based 2FA
   - Authenticator app support

5. **Social Login**
   - Google Sign In
   - Facebook Login

6. **Session Management**
   - View active sessions
   - Remote logout
   - Session timeout

---

## 🐛 Troubleshooting

### Issue: "Invalid credentials"
**Solution**: Check that email and password match, and user type is correct

### Issue: Token expired
**Solution**: Sign in again. Token expires after 7 days.

### Issue: Can't access protected pages
**Solution**: Make sure you're signed in and have the correct user type

### Issue: Demo accounts not working
**Solution**: Restart backend server to reload demo users

---

## 📞 Support

For issues or questions about the authentication system:
1. Check browser console for errors
2. Verify backend is running on port 5000
3. Check Network tab for API responses
4. Ensure all dependencies are installed

---

**Authentication System Complete! 🎉**

All three user types can now sign up, sign in, and access their respective features. The QR scanner allows anyone to track produce authenticity through the blockchain.
