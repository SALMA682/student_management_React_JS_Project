import React from 'react';
import './App.css';
import Layout from './components/Layout.jsx';
import Menu from './components/Menu.jsx';
import { ColorModeProvider } from './context/ColorModeContext.jsx';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ColorModeProvider>
          <Layout>
            <Menu />
          </Layout>
        </ColorModeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;