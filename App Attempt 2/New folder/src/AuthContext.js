import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        // Set default authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (err) {
        console.error('Error parsing user data:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const signup = async (userData, userType) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/signup`, {
        ...userData,
        userType
      });

      if (response.data.success) {
        const { token, user } = response.data.data;

        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        // Set authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // If farmer, also register farmer profile on backend so profile storage is populated
        if (user.userType === 'farmer') {
          try {
            const farmerRes = await axios.post(`${API_URL}/farmer/register`, {
              name: userData.name || user.name,
              aadhaar: userData.aadhaar || user.aadhaar,
              mobile: userData.mobile || user.mobile,
              email: userData.email || user.email,
              address: userData.address || user.address || '',
              district: userData.district || user.district,
              landSize: userData.landSize || user.landSize,
              farmerType: userData.farmerType || user.farmerType,
              crops: userData.crops || user.crops || [],
              landOwnership: userData.landOwnership || user.landOwnership,
              bankAccount: userData.bankAccount || user.bankAccount,
              hasIrrigation: userData.hasIrrigation || user.hasIrrigation,
              hasElectricity: userData.hasElectricity || user.hasElectricity,
            });

            if (farmerRes.data && farmerRes.data.success) {
              const updatedUser = { ...user, farmerProfile: farmerRes.data.data };
              localStorage.setItem('user', JSON.stringify(updatedUser));
              setUser(updatedUser);
            } else {
              setUser(user);
            }
          } catch (farmerErr) {
            console.warn('Farmer profile creation response error:', farmerErr?.response?.data || farmerErr.message);
            setUser(user);
          }
        } else {
          setUser(user);
        }

        return { success: true };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Signup failed';
      // If signup failed because user already exists, try signing in automatically
      if (err.response?.status === 409) {
        try {
          const signinResult = await signin({ email: userData.email, password: userData.password }, userType);
          if (signinResult.success) {
            return { success: true, signedIn: true };
          }
        } catch (signinErr) {
          console.warn('Automatic signin after existing user failed:', signinErr?.response?.data || signinErr.message);
        }
      }

      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const signin = async (credentials, userType) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/signin`, {
        ...credentials,
        userType
      });

      if (response.data.success) {
        const { token, user } = response.data.data;
        
        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Set authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(user);
        return { success: true };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Sign in failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const signout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setError(null);
  };

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    error,
    signup,
    signin,
    signout,
    updateUser,
    isAuthenticated: !!user,
    isFarmer: user?.userType === 'farmer',
    isRetailer: user?.userType === 'retailer',
    isConsumer: user?.userType === 'consumer',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
