const key = 'ct-news-admin-session';

// Authentication itself lives only in a Secure, HttpOnly cookie set by the API.
// This marker is not a credential; it simply avoids an unnecessary request while navigating.
export const getToken = () => sessionStorage.getItem(key);
export const setToken = () => sessionStorage.setItem(key, 'active');
export const clearToken = () => sessionStorage.removeItem(key);
export const adminHeaders = () => ({});
