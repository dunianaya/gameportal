/**
 * Menyesuaikan protokol URL game (http/https) mengikuti protokol halaman saat ini
 * untuk domain yang memerlukan kesesuaian protokol (mis. dragonballbt3.online).
 */
export const resolveGameUrl = (url) => {
  if (!url) return url;
  if (typeof window !== 'undefined' && url.includes('dragonballbt3.online')) {
    return url.replace(/^https?:/i, window.location.protocol);
  }
  return url;
};
