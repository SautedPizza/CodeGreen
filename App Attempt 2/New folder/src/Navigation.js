import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Switch, Menu, MenuItem, Avatar } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  AccountBalance as BlockchainIcon,
  MonetizationOn as SubsidyIcon,
  Person as ProfileIcon,
  Language as LanguageIcon,
  QrCodeScanner as ScannerIcon,
  ExitToApp as SignOutIcon,
} from '@mui/icons-material';
import { useLanguage } from './App';
import { useAuth } from './AuthContext';

const Navigation = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { user, signout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const isActive = (path) => location.pathname === path;

  const handleUserMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = () => {
    signout();
    handleUserMenuClose();
    navigate('/');
  };

  let navItems = [
    { path: '/', label: t('home'), icon: <HomeIcon /> },
  ];

  // Show tracker only after login. If not authenticated, don't show blockchain.
  if (isAuthenticated) {
    if (user?.userType === 'farmer') {
      navItems = navItems.concat([
        { path: '/blockchain', label: t('blockchainTracker'), icon: <BlockchainIcon /> },
        { path: '/subsidy', label: t('subsidyPortal'), icon: <SubsidyIcon /> },
        { path: '/scanner', label: language === 'ta' ? 'ஸ்கேனர்' : 'Scanner', icon: <ScannerIcon /> },
      ]);
    } else {
      // Retailers and consumers (authenticated) get tracker only
      navItems = navItems.concat([
        { path: '/blockchain', label: t('blockchainTracker'), icon: <BlockchainIcon /> },
      ]);
    }
  }

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{
        background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
        borderBottom: '4px solid #ff6f00',
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        {/* Logo and Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 4 }}>
          <Typography
            variant="h5"
            component={Link}
            to="/"
            sx={{
              fontWeight: 800,
              color: 'white',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              letterSpacing: '0.5px',
            }}
          >
            <span style={{ fontSize: '2rem' }}>🌾</span>
            {language === 'ta' ? 'தமிழ்நாடு விவசாயம்' : 'TN Agri Platform'}
          </Typography>
        </Box>

        {/* Navigation Links */}
        <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              startIcon={item.icon}
              sx={{
                color: 'white',
                fontWeight: isActive(item.path) ? 700 : 500,
                backgroundColor: isActive(item.path) ? 'rgba(255,255,255,0.15)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.2)',
                },
                borderRadius: 2,
                px: 3,
                fontSize: '1rem',
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>

        {/* Language Switcher */}
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: 3,
            px: 2,
            py: 0.5,
            mr: 2,
          }}
        >
          <Typography 
            sx={{ 
              color: 'white', 
              fontWeight: 600,
              fontSize: '0.95rem',
            }}
          >
            EN
          </Typography>
          <Switch
            checked={language === 'ta'}
            onChange={toggleLanguage}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: '#ff6f00',
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: '#ff6f00',
              },
            }}
          />
          <Typography 
            sx={{ 
              color: 'white', 
              fontWeight: 600,
              fontSize: '0.95rem',
            }}
          >
            தமிழ்
          </Typography>
        </Box>

        {/* User Menu or Sign In */}
        {isAuthenticated ? (
          <>
            <IconButton
              onClick={handleUserMenuOpen}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.3)',
                },
              }}
            >
              <Avatar
                sx={{
                  bgcolor: '#ff6f00',
                  width: 36,
                  height: 36,
                  fontSize: '1rem',
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleUserMenuClose}
              sx={{ mt: 1 }}
            >
              <Box sx={{ px: 2, py: 1, minWidth: 200 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {user?.email}
                </Typography>
                <Typography variant="caption" display="block" sx={{ 
                  mt: 0.5, 
                  px: 1, 
                  py: 0.25, 
                  backgroundColor: '#e8f5e9', 
                  borderRadius: 1,
                  textTransform: 'capitalize',
                }}>
                  {user?.userType}
                </Typography>
              </Box>
              <MenuItem component={Link} to="/profile" onClick={handleUserMenuClose}>
                <ProfileIcon sx={{ mr: 1 }} />
                {t('profile')}
              </MenuItem>
              <MenuItem onClick={handleSignOut}>
                <SignOutIcon sx={{ mr: 1 }} />
                {language === 'ta' ? 'வெளியேறு' : 'Sign Out'}
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              component={Link}
              to="/signin"
              variant="outlined"
              sx={{
                color: 'white',
                borderColor: 'white',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              {language === 'ta' ? 'உள்நுழையவும்' : 'Sign In'}
            </Button>
            <Button
              component={Link}
              to="/signup"
              variant="contained"
              sx={{
                backgroundColor: '#ff6f00',
                '&:hover': {
                  backgroundColor: '#c43e00',
                },
              }}
            >
              {language === 'ta' ? 'பதிவு செய்யுங்கள்' : 'Sign Up'}
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;
