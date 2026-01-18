import React, { useState, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Context
import { AuthProvider, useAuth } from './AuthContext';

// Pages
import Home from './Home';
import SignUp from './SignUp';
import SignIn from './SignIn';
import BlockchainTracker from './BlockchainTracker';
import SubsidyPortal from './SubsidyPortal';
import FarmerProfile from './FarmerProfile';
import QRScanner from './QRScanner';

// Components
import Navigation from './Navigation';

// Translations
import { translations } from './translations';

// Create Language Context
export const LanguageContext = createContext();

// Custom hook for language
export const useLanguage = () => useContext(LanguageContext);

// Tamil Nadu Agricultural Theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#2e7d32', // Agricultural green
      light: '#60ad5e',
      dark: '#005005',
    },
    secondary: {
      main: '#ff6f00', // Tamil culture orange
      light: '#ffa040',
      dark: '#c43e00',
    },
    background: {
      default: '#f1f8e9',
      paper: '#ffffff',
    },
    text: {
      primary: '#1b5e20',
      secondary: '#558b2f',
    },
  },
  typography: {
    fontFamily: '"Noto Sans Tamil", "Roboto", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    button: {
      fontSize: '1.1rem',
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '12px 32px',
          fontSize: '1.1rem',
        },
        sizeLarge: {
          padding: '16px 48px',
          fontSize: '1.2rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
  },
});

function App() {
  const [language, setLanguage] = useState('en');
  const [farmerProfile, setFarmerProfile] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.farmerProfile || null;
    } catch (e) {
      return null;
    }
  });

  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ta' : 'en');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <LanguageContext.Provider 
          value={{ 
            language, 
            setLanguage, 
            toggleLanguage, 
            t,
            farmerProfile,
            setFarmerProfile
          }}
        >
          <Router>
            <div style={{ minHeight: '100vh', backgroundColor: '#f1f8e9' }}>
              <Navigation />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                {/* Blockchain Tracker is accessible to all users (including retailers/consumers) */}
                <Route path="/blockchain" element={<BlockchainTracker />} />

                {/* Farmer-only routes: subsidy, profile, scanner */}
                <Route
                  path="/subsidy"
                  element={
                    <RequireFarmer>
                      <SubsidyPortal />
                    </RequireFarmer>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <RequireFarmer>
                      <FarmerProfile />
                    </RequireFarmer>
                  }
                />
                <Route
                  path="/scanner"
                  element={
                    <RequireFarmer>
                      <QRScanner />
                    </RequireFarmer>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </Router>
        </LanguageContext.Provider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

// Route guard component to allow only farmers
function RequireFarmer({ children }) {
  const { isAuthenticated, isFarmer } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  if (!isFarmer) {
    // Non-farmers are redirected to the tracker
    return <Navigate to="/blockchain" replace />;
  }

  return children;
}
