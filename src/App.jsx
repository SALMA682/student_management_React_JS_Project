import React from 'react';
import './App.css';
import Layout from './components/Layout.jsx';
import Menu from './components/Menu.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Layout>
          <Menu />
        </Layout>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;