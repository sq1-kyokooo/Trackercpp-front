// Where each user gets their own key, free, with their Riot account.
export const RIOT_PORTAL_URL = 'https://developer.riotgames.com';

const API_KEY_FORMAT = /^RGAPI-[0-9a-z-]+$/i;

// Accepts what a copy and paste adds around the key. null means that it is not a key.
export function readTypedApiKey(tTyped: string): string | null {
  const tApiKey = tTyped.replace(/^[\s"']+|[\s"']+$/g, '');
  return API_KEY_FORMAT.test(tApiKey) ? tApiKey : null;
}
