



(function () {
  'use strict';

  


  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./service-worker.js')
        .then((reg) => console.log('[PWA] Service worker registered:', reg.scope))
        .catch((err) => console.warn('[PWA] Service worker registration failed:', err));
    });
  }

  


  function isIos() {
    const ua = window.navigator.userAgent;
    const iOSDevice = /iPad|iPhone|iPod/.test(ua);
    
    const iPadOS13Up = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return iOSDevice || iPadOS13Up;
  }

  function isInStandaloneMode() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true 
    );
  }

  


  function initPwaInstall() {
    const row       = document.getElementById('pwa-install-row');
    const installBtn = document.getElementById('pwa-install-btn');
    const iosOverlay = document.getElementById('pwa-ios-overlay');
    const iosSheet    = document.getElementById('pwa-ios-sheet');
    const iosClose    = document.getElementById('pwa-ios-close');

    if (!row || !installBtn) return;

    
    if (isInStandaloneMode()) return;

    let deferredPrompt = null;

    function openIosSheet() {
      iosOverlay?.classList.add('open');
      iosSheet?.classList.add('open');
    }

    function closeIosSheet() {
      iosOverlay?.classList.remove('open');
      iosSheet?.classList.remove('open');
    }

    iosClose?.addEventListener('click', closeIosSheet);
    iosOverlay?.addEventListener('click', closeIosSheet);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && iosSheet?.classList.contains('open')) closeIosSheet();
    });

    if (isIos()) {
      
      
      row.hidden = false;
      installBtn.addEventListener('click', openIosSheet);
      return;
    }

    
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      row.hidden = false; 
    });

    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('[PWA] Install prompt outcome:', outcome);
      deferredPrompt = null;
      row.hidden = true;
    });

    
    window.addEventListener('appinstalled', () => {
      row.hidden = true;
      deferredPrompt = null;
      console.log('[PWA] App installed');
    });
  }

  


  registerServiceWorker();
  document.addEventListener('DOMContentLoaded', initPwaInstall);
})();
