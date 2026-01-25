import React from 'react';
import './App.css';
import { CssBaseline } from '@mui/material';
import Layout from './components/Layout.jsx';
import Menu from './components/Menu.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { ColorModeProvider } from './context/ColorModeContext.jsx';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ColorModeProvider>
          <CssBaseline />
          <Layout>
            <Menu />
          </Layout>
        </ColorModeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;