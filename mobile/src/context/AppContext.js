import React, { createContext, useContext, useState, useEffect } from 'react';
import StorageService from '../services/storageService';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [age, setAge] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const storedUser = await StorageService.getUser();
      const storedAvatar = await StorageService.getAvatar();
      const storedAge = await StorageService.getAge();
      const storedToken = await StorageService.getToken();

      if (storedUser) setUser(storedUser);
      if (storedAvatar) setAvatar(storedAvatar);
      if (storedAge) setAge(storedAge);
      if (storedToken) setAuthToken(storedToken);
    } catch (error) {
      console.error('Error loading stored data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateAvatar = async (newAvatar) => {
    setAvatar(newAvatar);
    await StorageService.saveAvatar(newAvatar);
  };

  const updateAge = async (newAge) => {
    setAge(newAge);
    await StorageService.saveAge(newAge);
  };

  const login = async (userData, token) => {
    setUser(userData);
    setAuthToken(token);
    await StorageService.saveUser(userData);
    await StorageService.saveToken(token);
  };

  const logout = async () => {
    setUser(null);
    setAuthToken(null);
    setAvatar(null);
    setAge(null);
    await StorageService.clearAll();
  };

  const addConversation = (message) => {
    setConversations((prev) => [...prev, message]);
  };

  const clearConversations = () => {
    setConversations([]);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        avatar,
        age,
        conversations,
        isLoading,
        authToken,
        updateAvatar,
        updateAge,
        login,
        logout,
        addConversation,
        clearConversations,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
