import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { ThemeProvider }    from './context/ThemeContext.jsx';
import { AuthProvider }     from './context/AuthContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { CurrencyProvider } from './context/CurrencyContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CompareProvider }  from './context/CompareContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SettingsProvider>
            <CurrencyProvider>
              <WishlistProvider>
                <CompareProvider>
                  <App />
                </CompareProvider>
              </WishlistProvider>
            </CurrencyProvider>
          </SettingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
