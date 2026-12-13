import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const AppContext = createContext(null);

export const STORAGE_KEYS = Object.freeze({
  myList: 'cineflix_my_list',
  theme: 'cineflix-theme',
  users: 'cineflix_users',
  session: 'cineflix_session',
});

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialMyList() {
  const parsed = safeReadJson(STORAGE_KEYS.myList, []);
  if (!Array.isArray(parsed)) return [];
  return [...new Set(parsed.filter((item) => typeof item === 'string' && item.trim()))];
}

function getInitialSession() {
  const session = safeReadJson(STORAGE_KEYS.session, null);
  if (!session || typeof session.email !== 'string' || typeof session.username !== 'string') return null;
  return session;
}

function toHex(bytes) {
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  if (!window.crypto?.getRandomValues) {
    throw new Error('Secure browser storage is unavailable. Run CineFlix using the Vite development server (localhost) or HTTPS.');
  }
  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);
  return toHex(salt);
}

async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error('Password hashing is not supported in this browser context. Run CineFlix on localhost or HTTPS.');
  }
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return toHex(new Uint8Array(digest));
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [myList, setMyList] = useState(getInitialMyList);
  const [currentUser, setCurrentUser] = useState(getInitialSession);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch (error) {
      console.warn('CineFlix could not persist the theme preference:', error);
    }
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.myList || event.key === null) {
        setMyList(getInitialMyList());
      }
      if (event.key === STORAGE_KEYS.session || event.key === null) {
        setCurrentUser(getInitialSession());
      }
      if (event.key === STORAGE_KEYS.theme || event.key === null) {
        try {
          const stored = window.localStorage.getItem(STORAGE_KEYS.theme);
          setTheme(stored === 'light' ? 'light' : 'dark');
        } catch {
          setTheme('dark');
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => (previous === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleMyList = useCallback((title) => {
    if (!title || typeof title !== 'string') return false;
    const nextList = myList.includes(title)
      ? myList.filter((savedTitle) => savedTitle !== title)
      : [...myList, title];

    try {
      window.localStorage.setItem(STORAGE_KEYS.myList, JSON.stringify(nextList));
      setMyList(nextList);
      return true;
    } catch (error) {
      console.error('CineFlix could not update My List:', error);
      return false;
    }
  }, [myList]);

  const signUp = useCallback(async ({ username, email, password }) => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 2) throw new Error('Username must contain at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Enter a valid email address.');
    if (password.length < 6) throw new Error('Password must contain at least 6 characters.');

    const users = safeReadJson(STORAGE_KEYS.users, []);
    if (!Array.isArray(users)) {
      throw new Error('The saved account list is invalid. Clear the CineFlix demo account data and sign up again.');
    }
    if (users.some((user) => user?.email === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    // Hashing is asynchronous, so the form can demonstrate Promise-based logic without a backend.
    const salt = createSalt();
    const passwordHash = await hashPassword(password, salt);
    const newUser = {
      username: cleanUsername,
      email: cleanEmail,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    const session = { username: cleanUsername, email: cleanEmail };

    try {
      window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify([...users, newUser]));
      window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      setCurrentUser(session);
      return session;
    } catch {
      throw new Error('CineFlix could not save the account in Local Storage. Check the browser storage settings.');
    }
  }, []);

  const signIn = useCallback(async ({ email, password, remember = true }) => {
    const cleanEmail = email.trim().toLowerCase();
    const users = safeReadJson(STORAGE_KEYS.users, []);
    if (!Array.isArray(users)) {
      throw new Error('The saved account list is invalid. Clear the CineFlix demo account data and sign up again.');
    }

    const user = users.find((item) => item?.email === cleanEmail);
    if (!user) throw new Error('No account was found for this email. Please sign up first.');

    const passwordHash = await hashPassword(password, user.salt);
    if (passwordHash !== user.passwordHash) throw new Error('Incorrect password. Please try again.');

    const session = { username: user.username, email: user.email };
    try {
      if (remember) {
        window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.session);
      }
      setCurrentUser(session);
      return session;
    } catch {
      throw new Error('The browser could not save your session. Check that Local Storage is enabled.');
    }
  }, []);

  const signOut = useCallback(() => {
    setCurrentUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch (error) {
      console.warn('CineFlix could not clear the saved session:', error);
    }
  }, []);

  const value = useMemo(() => ({
    theme,
    toggleTheme,
    myList,
    toggleMyList,
    currentUser,
    signUp,
    signIn,
    signOut,
    searchQuery,
    setSearchQuery,
  }), [theme, toggleTheme, myList, toggleMyList, currentUser, signUp, signIn, signOut, searchQuery]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider.');
  return context;
}
