import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const CURRENCY_META = {
  USD: { symbol: '$', label: 'US Dollar' },
  GBP: { symbol: '£', label: 'British Pound' },
  EUR: { symbol: '€', label: 'Euro' },
  XAF: { symbol: 'FCFA', label: 'Central African CFA Franc' },
  NGN: { symbol: '₦', label: 'Nigerian Naira' },
  CAD: { symbol: 'CA$', label: 'Canadian Dollar' },
};

const STORAGE_KEY = 'smartcart_currency';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(localStorage.getItem(STORAGE_KEY) || 'USD');
  const [rates, setRates] = useState({ USD: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/currency/rates')
      .then((res) => setRates(res.data.rates))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const setCurrency = (code) => {
    setCurrencyState(code);
    localStorage.setItem(STORAGE_KEY, code);
  };

  // Converts a USD amount (what's actually stored/charged) to the display currency, formatted with the right symbol.
  const formatPrice = (usdAmount) => {
    const rate = rates[currency];
    if (!rate) return `$${usdAmount.toFixed(2)}`; // fall back to USD if a rate is missing
    const converted = usdAmount * rate;
    const { symbol } = CURRENCY_META[currency];
    // XAF and NGN conventionally show no decimal places; others show 2
    const decimals = currency === 'XAF' ? 0 : 2;
    return `${symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, loading, CURRENCY_META }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}