/**
 * Secure token storage utilities using AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = '@auth_token';
const USER_DATA_KEY = '@user_data';

/**
 * Store authentication token
 */
export const storeToken = async (token: string): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    console.log('✅ Token stored successfully');
    return true;
  } catch (error) {
    console.error('❌ Error storing token:', error);
    return false;
  }
};

/**
 * Retrieve authentication token
 */
export const getToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('❌ Error getting token:', error);
    return null;
  }
};

/**
 * Remove authentication token
 */
export const removeToken = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    console.log('✅ Token removed successfully');
    return true;
  } catch (error) {
    console.error('❌ Error removing token:', error);
    return false;
  }
};

/**
 * Store user data
 */
export const storeUserData = async (userData: Record<string, any>): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    console.log('✅ User data stored successfully');
    return true;
  } catch (error) {
    console.error('❌ Error storing user data:', error);
    return false;
  }
};

/**
 * Retrieve user data
 */
export const getUserData = async (): Promise<Record<string, any> | null> => {
  try {
    const userData = await AsyncStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('❌ Error getting user data:', error);
    return null;
  }
};

/**
 * Remove user data
 */
export const removeUserData = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(USER_DATA_KEY);
    console.log('✅ User data removed successfully');
    return true;
  } catch (error) {
    console.error('❌ Error removing user data:', error);
    return false;
  }
};

/**
 * Clear all stored authentication data
 */
export const clearAuthData = async (): Promise<boolean> => {
  try {
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, USER_DATA_KEY]);
    console.log('✅ All auth data cleared successfully');
    return true;
  } catch (error) {
    console.error('❌ Error clearing auth data:', error);
    return false;
  }
};

/**
 * Check if user is authenticated (has token)
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const token = await getToken();
    return token !== null && token.length > 0;
  } catch (error) {
    console.error('❌ Error checking authentication:', error);
    return false;
  }
};
