import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      if (userData.role === 'ADMIN') {
        fetchAllUsers();
      }
    }
    setLoading(false);
  }, []);

  const fetchAllUsers = async () => {
    try {
      const response = await userAPI.getAll();
      setAllUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      const { token, id, name, email: userEmail, role } = response.data;
      
      localStorage.setItem('token', token);
      const userData = { id, name, email: userEmail, role };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      if (role === 'ADMIN') {
        await fetchAllUsers();
      }
      
      toast.success('Login successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const response = await authAPI.register(name, email, password, role);
      const { token, id, name: userName, email: userEmail, role: userRole } = response.data;
      
      localStorage.setItem('token', token);
      const userData = { id, name: userName, email: userEmail, role: userRole };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      toast.success('Registration successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setAllUsers([]);
    toast.success('Logged out successfully');
  };

  const isAdmin = () => {
    return user?.role === 'ADMIN';
  };

  const isDeveloper = () => {
    return user?.role === 'DEVELOPER';
  };

  const isTester = () => {
    return user?.role === 'TESTER';
  };

  return (
    <AuthContext.Provider value={{ 
      user, allUsers, setAllUsers, login, register, logout, loading, fetchAllUsers,
      isAdmin, isDeveloper, isTester
    }}>
      {children}
    </AuthContext.Provider>
  );
};