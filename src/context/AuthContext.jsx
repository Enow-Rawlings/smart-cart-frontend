import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // on app load, check if we have a saved token and fetch the user it belongs to
  useEffect(() => {
    const token = localStorage.getItem('smartcart_token');
    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('smartcart_token')) // token was invalid/expired
      .finally(() => setLoading(false));
  }, []);

 const login = async (email, password) => {
  const data = await loginUser(email, password);
  localStorage.setItem('smartcart_token', data.token);
  setUser(data.user);
  return data; // return it so callers (like Login page) can act on the role immediately
};

  const register = async (name, email, password) => {
    const data = await registerUser(name, email, password);
    localStorage.setItem('smartcart_token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('smartcart_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}