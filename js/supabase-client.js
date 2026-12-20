(function (window) {
  'use strict';

  const SUPABASE_URL = 'https://aagwbecelhmdwmwsulzf.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZ3diZWNlbGhtZHdtd3N1bHpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MDcwMzEsImV4cCI6MjEwNDk4MzAzMX0.TdDThHk9WuOtgWSN5CvOlA5ToPGxz1cxcAk-SvcBs1s';
  const SUPABASE_SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.min.js';

  window.CASASHOES_SUPABASE_URL = SUPABASE_URL;
  window.CASASHOES_SUPABASE_KEY = SUPABASE_ANON_KEY;

  let client = null;
  let loadPromise = null;

  function initClient() {
    if (client) return client;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        });
        window.sbClient = client;
        window.supabaseClient = client;
        if (window.SupabaseHelper) window.SupabaseHelper.client = client;
      } catch (err) {
        console.error('[Supabase] Failed to initialize client:', err);
      }
    }
    return client;
  }

  function loadSdkScript() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve(initClient());
    }
    if (loadPromise) return loadPromise;

    loadPromise = new Promise((resolve) => {
      const existing = document.querySelector(`script[src="${SUPABASE_SDK_URL}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(initClient()), { once: true });
        existing.addEventListener('error', () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = SUPABASE_SDK_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve(initClient());
      script.onerror = () => {
        loadPromise = null;
        resolve(null);
      };
      document.head.appendChild(script);
    });
    return loadPromise;
  }

  // Initialize synchronously only if SDK is already present (e.g., admin pages)
  initClient();
  window.sbClient = client;
  window.supabaseClient = client;
  window.ensureSupabase = loadSdkScript;

  window.SupabaseHelper = {
    client,
    isAvailable() {
      return !!window.sbClient;
    },
    ensure: loadSdkScript,
    async getUser() {
      const c = await loadSdkScript();
      if (!c) return null;
      try {
        const { data: { user }, error } = await c.auth.getUser();
        if (error || !user) return null;
        return user;
      } catch (e) {
        return null;
      }
    },
    async getSession() {
      const c = await loadSdkScript();
      if (!c) return null;
      try {
        const { data: { session }, error } = await c.auth.getSession();
        if (error || !session) return null;
        return session;
      } catch (e) {
        return null;
      }
    }
  };
})(window);
