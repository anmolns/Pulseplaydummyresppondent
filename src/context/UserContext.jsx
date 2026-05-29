import React, { createContext, useState, useEffect, useContext } from 'react';
import { api, normalizeUser } from '../services/api';
import { translations } from '../services/translations';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem('pp_lang') || 'sv';
  });

  const setLang = (newLang) => {
    localStorage.setItem('pp_lang', newLang);
    setLangState(newLang);
  };

  const t = (key, variables = {}) => {
    const dict = translations[lang] || translations.sv;
    let text = dict[key];
    if (text === undefined) {
      // Fallback to Swedish
      text = translations.sv[key] || key;
    }

    // Replace template strings like {variable} with values
    Object.keys(variables).forEach(varKey => {
      text = text.replace(new RegExp(`\\{${varKey}\\}`, 'g'), variables[varKey]);
    });

    return text;
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('pp_respondent_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return { data: null, error: 'No token' };
    }

    const { data, error } = await api.me();
    if (!error && data) {
      const normalized = normalizeUser(data);
      setUser(normalized);
      localStorage.setItem('pp_user', JSON.stringify(normalized));
      return { data: normalized, error: null };
    } else {
      const cachedUser = localStorage.getItem('pp_user');
      if (cachedUser) {
        try {
          const parsed = normalizeUser(JSON.parse(cachedUser));
          setUser(parsed);
          localStorage.setItem('pp_user', JSON.stringify(parsed));
          return { data: parsed, error: null };
        } catch (e) {
          // ignore
        }
      }
      return { data: null, error };
    }
  };

  const refreshPoints = async () => {
    const token = localStorage.getItem('pp_respondent_token');
    if (!token) return { data: null, error: 'No token' };

    const { data, error } = await api.points();
    if (!error && data) {
      setUser(prev => {
        if (!prev) return null;
        const updated = {
          ...prev,
          total_points: data.total_points,
          tier: data.tier,
          recent_transactions: data.recent_transactions
        };
        localStorage.setItem('pp_user', JSON.stringify(updated));
        return updated;
      });
      return { data, error: null };
    }
    return { data: null, error };
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('pp_respondent_token');
      if (token) {
        await refreshUser();
        await refreshPoints();
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser, refreshPoints, loading, lang, setLang, t }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
