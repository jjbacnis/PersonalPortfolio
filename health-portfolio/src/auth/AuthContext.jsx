import { useEffect, useState } from 'react';
import { AuthContext } from './authContextStore';

const TOKEN_KEY = 'authToken';

function getTokenClaims(token) {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;

    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const binaryPayload = window.atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
    const bytes = Uint8Array.from(binaryPayload, (character) => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function getTokenExpiry(token) {
  const claims = getTokenClaims(token);
  return Number.isFinite(claims?.exp) ? claims.exp * 1000 : null;
}

function readValidToken() {
  const token = window.localStorage.getItem(TOKEN_KEY);
  const expiry = token ? getTokenExpiry(token) : null;
  if (!expiry || expiry <= Date.now()) {
    window.localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
}

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(readValidToken);
  const claims = token ? getTokenClaims(token) : null;

  function login(nextToken) {
    const expiry = getTokenExpiry(nextToken);
    if (!expiry || expiry <= Date.now()) {
      throw new Error('The server returned an invalid or expired token.');
    }

    window.localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
  }

  function logout() {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }

  useEffect(() => {
    if (!token) return undefined;

    const expiry = getTokenExpiry(token);
    const timeout = window.setTimeout(logout, Math.max(0, expiry - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [token]);

  useEffect(() => {
    function syncToken(event) {
      if (event.key === TOKEN_KEY) {
        setToken(readValidToken());
      }
    }

    window.addEventListener('storage', syncToken);
    return () => window.removeEventListener('storage', syncToken);
  }, []);

  return (
    <AuthContext.Provider value={{
      token,
      userId: claims?.sub || null,
      username: claims?.username || null,
      isAdmin: claims?.admin === true,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
