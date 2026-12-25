const key = 'bd-admin-token';

export const getToken = () => localStorage.getItem(key);
export const setToken = (token) => localStorage.setItem(key, token);
export const clearToken = () => localStorage.removeItem(key);
export const adminHeaders = () => ({ Authorization: `Bearer ${getToken()}` });
