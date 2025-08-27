'use client';

import { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // Verificar si hay un usuario guardado en localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setAuthState({ user, isLoading: false, error: null });
      } catch (error) {
        localStorage.removeItem('user');
        setAuthState({ user: null, isLoading: false, error: null });
      }
    } else {
      setAuthState({ user: null, isLoading: false, error: null });
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Validaciones básicas
      if (!email || !password) {
        throw new Error('Email y contraseña son requeridos');
      }

      if (!email.includes('@')) {
        throw new Error('Email no válido');
      }

      if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }

      // Simular autenticación
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Verificar si el usuario existe en localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find((u: any) => u.email === email && u.password === password);

      if (!user) {
        throw new Error('Credenciales incorrectas');
      }

      const loggedUser = {
        id: user.id,
        email: user.email,
        name: user.name,
      };

      localStorage.setItem('user', JSON.stringify(loggedUser));
      setAuthState({ user: loggedUser, isLoading: false, error: null });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error de autenticación';
      setAuthState(prev => ({ ...prev, isLoading: false, error: errorMessage }));
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Validaciones básicas
      if (!name || !email || !password) {
        throw new Error('Todos los campos son requeridos');
      }

      if (!email.includes('@')) {
        throw new Error('Email no válido');
      }

      if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }

      // Simular registro
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Verificar si el usuario ya existe
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const existingUser = users.find((u: any) => u.email === email);

      if (existingUser) {
        throw new Error('El usuario ya existe');
      }

      // Crear nuevo usuario
      const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password, // En producción, esto debería estar hasheado
      };

      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      const loggedUser = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      };

      localStorage.setItem('user', JSON.stringify(loggedUser));
      setAuthState({ user: loggedUser, isLoading: false, error: null });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error de registro';
      setAuthState(prev => ({ ...prev, isLoading: false, error: errorMessage }));
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setAuthState({ user: null, isLoading: false, error: null });
  };

  return {
    user: authState.user,
    isLoading: authState.isLoading,
    error: authState.error,
    login,
    register,
    logout,
    isAuthenticated: !!authState.user,
  };
};
