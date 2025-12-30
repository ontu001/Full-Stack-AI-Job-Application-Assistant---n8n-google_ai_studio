
import { AUTH_WEBHOOK_URL } from '../constants';
import { GoogleSheetsUser } from '../types';

/**
 * Robustly sanitizes the response from the webhook.
 */
const sanitizeResponse = (text: string): string => {
  let cleaned = text.trim();
  if (!cleaned) return '';

  const extractFromObject = (obj: any): string => {
    if (typeof obj === 'string') return obj;
    if (Array.isArray(obj)) return extractFromObject(obj[0]);
    if (typeof obj === 'object' && obj !== null) {
      return obj.status || obj.message || obj.result || obj.auth || JSON.stringify(obj);
    }
    return String(obj);
  };

  try {
    // Handle double-quoted string literals
    if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
      try {
        const unquoted = JSON.parse(cleaned);
        if (typeof unquoted === 'string') cleaned = unquoted.trim();
      } catch (e) {}
    }
    
    const parsed = JSON.parse(cleaned);
    cleaned = extractFromObject(parsed);
  } catch (e) {
    // Treat as raw text if JSON parse fails
  }

  return cleaned.replace(/[^\x20-\x7E]/g, '').trim();
};

export const loginUser = async (credentials: { email: string; password?: string; google_token?: string }): Promise<string> => {
  try {
    const response = await fetch(AUTH_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'login',
        ...credentials,
        timestamp: new Date().toISOString()
      }),
    });

    const rawText = await response.text();
    return sanitizeResponse(rawText);
  } catch (error: any) {
    return 'network_error';
  }
};

export const registerUser = async (user: GoogleSheetsUser): Promise<string> => {
  try {
    const response = await fetch(AUTH_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'register',
        name: user.Name,
        email: user.Email,
        password: user.Password,
        timestamp: new Date().toISOString()
      }),
    });

    const rawText = await response.text();
    return sanitizeResponse(rawText);
  } catch (error) {
    return 'network_error';
  }
};

export const logRequest = async (email: string, name: string): Promise<void> => {
  try {
    await fetch(AUTH_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'log',
        type: 'Request Log',
        name: name,
        email: email,
        timestamp: new Date().toISOString()
      }),
    });
  } catch (error) {}
};
