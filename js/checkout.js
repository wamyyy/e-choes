/* =====================================================
   CasaShoes — Checkout Flow
   Handles: cart -> checkout form -> animated confirmation
   All inside the same cart drawer (no page navigation).
   ===================================================== */

(function () {
  'use strict';

  const FIELDS = ['firstname', 'lastname', 'phone', 'email', 'street', 'city'];
  let sceneTimers = [];

  const CITY_REGION_MAP = {
    'casablanca': { region: 'Casablanca-Settat', postal: '20000' },
    'rabat': { region: 'Rabat-Salé-Kénitra', postal: '10000' },
    'marrakech': { region: 'Marrakech-Safi', postal: '40000' },
    'fès': { region: 'Fès-Meknès', postal: '30000' },
    'fes': { region: 'Fès-Meknès', postal: '30000' },
    'tanger': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '90000' },
    'agadir': { region: 'Souss-Massa', postal: '80000' },
    'meknès': { region: 'Fès-Meknès', postal: '50000' },
    'meknes': { region: 'Fès-Meknès', postal: '50000' },
    'salé': { region: 'Rabat-Salé-Kénitra', postal: '11000' },
    'sale': { region: 'Rabat-Salé-Kénitra', postal: '11000' },
    'oujda': { region: "L'Oriental", postal: '60000' },
    'kénitra': { region: 'Rabat-Salé-Kénitra', postal: '14000' },
    'kenitra': { region: 'Rabat-Salé-Kénitra', postal: '14000' },
    'tétouan': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '93000' },
    'tetouan': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '93000' },
    'safi': { region: 'Marrakech-Safi', postal: '46000' },
    'essaouira': { region: 'Marrakech-Safi', postal: '44000' },
    'el jadida': { region: 'Casablanca-Settat', postal: '24000' },
    'nador': { region: "L'Oriental", postal: '62000' },
    'al hoceïma': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '32000' },
    'al hoceima': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '32000' },
    'chefchaouen': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '91000' },
    'dakhla': { region: 'Dakhla-Oued Ed-Dahab', postal: '73000' },
    'laâyoune': { region: 'Laâyoune-Sakia El Hamra', postal: '70000' },
    'laayoune': { region: 'Laâyoune-Sakia El Hamra', postal: '70000' },
    'mohammedia': { region: 'Casablanca-Settat', postal: '28800' },
    'taza': { region: 'Fès-Meknès', postal: '35000' },
    'khouribga': { region: 'Béni Mellal-Khénifra', postal: '25000' },
    'béni mellal': { region: 'Béni Mellal-Khénifra', postal: '23000' },
    'beni mellal': { region: 'Béni Mellal-Khénifra', postal: '23000' },
    'settat': { region: 'Casablanca-Settat', postal: '26000' },
    'berrechid': { region: 'Casablanca-Settat', postal: '26100' },
    'errachidia': { region: 'Drâa-Tafilalet', postal: '52000' },
    'ouarzazate': { region: 'Drâa-Tafilalet', postal: '45000' },
    'taroudant': { region: 'Souss-Massa', postal: '83000' },
    'guelmim': { region: 'Guelmim-Oued Noun', postal: '81000' },
    'tiznit': { region: 'Souss-Massa', postal: '85000' },
    'nakhila': { region: 'Casablanca-Settat', postal: '26050' },
    'fnideq': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '93200' },
    "m'diq": { region: 'Tanger-Tétouan-Al Hoceïma', postal: '93250' },
    'mdiq': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '93250' },
    'asilah': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '90050' },
    'larache': { region: 'Tanger-Tétouan-Al Hoceïma', postal: '92000' },
    'khénifra': { region: 'Béni Mellal-Khénifra', postal: '54000' },
    'khenifra': { region: 'Béni Mellal-Khénifra', postal: '54000' },
    'midelt': { region: 'Drâa-Tafilalet', postal: '54350' },
    'sefrou': { region: 'Fès-Meknès', postal: '31000' },
    'tiflet': { region: 'Rabat-Salé-Kénitra', postal: '15400' },
    'khémisset': { region: 'Rabat-Salé-Kénitra', postal: '15000' },
    'khemisset': { region: 'Rabat-Salé-Kénitra', postal: '15000' },
    'sidi kacem': { region: 'Rabat-Salé-Kénitra', postal: '16000' },
    'sidi slimane': { region: 'Rabat-Salé-Kénitra', postal: '14200' },
    'el kelaâ des sraghna': { region: 'Marrakech-Safi', postal: '43000' },
    'el kelaa des sraghna': { region: 'Marrakech-Safi', postal: '43000' },
    'benguerir': { region: 'Marrakech-Safi', postal: '42150' },
    'oued zem': { region: 'Béni Mellal-Khénifra', postal: '25300' },
    'fquih ben salah': { region: 'Béni Mellal-Khénifra', postal: '23200' },
    'oualidia': { region: 'Casablanca-Settat', postal: '24252' },
    'tan-tan': { region: 'Guelmim-Oued Noun', postal: '82000' },
    'tan tan': { region: 'Guelmim-Oued Noun', postal: '82000' },
    'smara': { region: 'Laâyoune-Sakia El Hamra', postal: '72000' },
    'boujdour': { region: 'Laâyoune-Sakia El Hamra', postal: '71000' }
  };

  /* --- Helpers --- */
  function $(id) { return document.getElementById(id); }
  function drawer() { return $('cart-drawer'); }

  function setStep(step) {
    const d = drawer();
    if (d) d.dataset.step = step; // 'cart' | 'checkout' | 'confirm'
  }

  function clearTimers() {
    sceneTimers.forEach(t => clearTimeout(t));
    sceneTimers = [];
  }

  /* --- Step: Cart -> Checkout --- */
  function goToCheckout() {
    const cartApi = window.NEXSOLE && window.NEXSOLE.cart;
    if (!cartApi || cartApi.getCartCount() === 0) {
      cartApi && cartApi.showToast('Your cart is empty.', 'error');
      return;
    }
    fillSummary();
    setStep('checkout');
    const first = $('checkout-firstname');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 380);
    if (window.turnstile) {
      try { window.turnstile.reset(); } catch (e) {}
    }
  }

  function backToCart() {
    setStep('cart');
  }

  function fillSummary() {
    const cartApi = window.NEXSOLE && window.NEXSOLE.cart;
    if (!cartApi) return;
    const total = `${cartApi.getCartTotal().toFixed(2)} DH`;
    const sub = $('checkout-subtotal');
    const tot = $('checkout-total');
    if (sub) sub.textContent = total;
    if (tot) tot.textContent = total;
  }

  /* --- Validation --- */
  function fieldEls(name) {
    return {
      input: $(`checkout-${name}`),
      error: document.querySelector(`[data-error-for="${name}"]`)
    };
  }

  function showError(name, msg) {
    const { input, error } = fieldEls(name);
    if (input) input.classList.add('invalid');
    if (error) { error.textContent = msg; error.hidden = false; }
  }

  function clearError(name) {
    const { input, error } = fieldEls(name);
    if (input) input.classList.remove('invalid');
    if (error) error.hidden = true;
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  const WHATSAPP_PHONE = '212770220925';
  const WHATSAPP_DISPLAY = '0770220925';

  function validate(data) {
    let ok = true;
    FIELDS.forEach(clearError);

    if (!data.firstname.trim()) {
      showError('firstname', 'Veuillez renseigner votre prénom.');
      ok = false;
    }
    if (!data.lastname.trim()) {
      showError('lastname', 'Veuillez renseigner votre nom.');
      ok = false;
    }

    const phoneClean = data.phone.replace(/[\s.-]/g, '');
    // Moroccan phone format: 06/07/05 or +2126/+2127/+2125
    if (!/^(?:(?:\+?212)|0)[5-7]\d{8}$/.test(phoneClean)) {
      showError('phone', 'Numéro de téléphone marocain invalide (ex: 06 12 34 56 78 ou 07 70 22 09 25).');
      ok = false;
    }

    // Email is OPTIONAL for Moroccan COD checkout
    const emailClean = data.email.trim();
    if (emailClean && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailClean)) {
      showError('email', 'Format d\'email invalide (ou laissez vide).');
      ok = false;
    }

    if (!data.street.trim()) {
      showError('street', 'Veuillez entrer votre adresse de livraison.');
      ok = false;
    }

    if (!data.city.trim()) {
      showError('city', 'Veuillez sélectionner votre ville.');
      ok = false;
    }

    return ok;
  }

  /* --- Submit --- */
  function handleSubmit(e) {
    e.preventDefault();
    const form = $('checkout-form');
    if (!form) return;

    // Retrieve Cloudflare Turnstile token from form or window.turnstile
    const turnstileInput = form.querySelector('[name="cf-turnstile-response"]');
    const turnstileToken = (turnstileInput && turnstileInput.value.trim()) || 
                           (window.turnstile ? window.turnstile.getResponse() : '');

    const turnstileErr = $('turnstile-error');
    if (turnstileErr) turnstileErr.hidden = true;

    const data = {
      firstname: escapeHtml(form.firstname.value.trim()),
      lastname: escapeHtml(form.lastname.value.trim()),
      phone: form.phone.value.trim(),
      email: escapeHtml(form.email.value.trim()),
      street: escapeHtml(form.street?.value?.trim() || ''),
      apartment: escapeHtml(form.apartment?.value?.trim() || ''),
      city: escapeHtml(form.city?.value?.trim() || 'Casablanca'),
      'cf-turnstile-response': turnstileToken
    };

    if (!validate(data)) {
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus({ preventScroll: true });
      return;
    }

    // Check if security verification is completed
    if (!turnstileToken) {
      if (turnstileErr) {
        turnstileErr.textContent = 'Veuillez valider la vérification de sécurité (Turnstile).';
        turnstileErr.hidden = false;
      }
      return;
    }

    const btn = $('checkout-submit-btn');
    if (btn) { btn.disabled = true; btn.classList.add('loading'); }

    placeOrder(data).finally(() => {
      if (btn) { btn.disabled = false; btn.classList.remove('loading'); }
    });
  }

  function genOrderId() {
    return 'CS-' + Math.floor(100000 + Math.random() * 900000);
  }

  async function placeOrder(data) {
    const orderId = genOrderId();
    const idEl = $('order-id-value');
    if (idEl) idEl.textContent = orderId;

    const fullAddress = [
      data.street,
      data.apartment,
      data.city,
      'Maroc'
    ].filter(Boolean).join(', ');

    const cartApi = window.NEXSOLE && window.NEXSOLE.cart;
    const accountApi = window.NEXSOLE && window.NEXSOLE.account;
    const rawCart = JSON.parse(localStorage.getItem('nexsole_cart') || '[]');
    const cartTotal = cartApi ? cartApi.getCartTotal() : 0;

    let authUserId = null;
    if (window.sbClient) {
      try {
        const { data: userData } = await window.sbClient.auth.getUser();
        if (userData && userData.user) {
          authUserId = userData.user.id;
        }
      } catch (e) {}
    }

    const numericId = orderId.replace(/[^0-9]/g, '') || String(Math.floor(1000 + Math.random() * 9000));
    const now = new Date();
    const adminOrder = {
      id: orderId,
      order_number: '#' + numericId,
      created_at: now.toISOString(),
      date_display: now.toLocaleDateString('fr-MA', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + now.toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' }),
      agent_name: 'Admin Auto',
      agent_avatar: 'AD',
      agent_color: 'bg-blue-100 text-blue-700',
      tracking_code: 'AMN-' + Math.floor(10000 + Math.random() * 90000) + '-MA',
      tracking_carrier: 'Amana Express',
      firstname: data.firstname,
      lastname: data.lastname,
      client_name: (data.firstname + ' ' + data.lastname).trim(),
      client_email: data.email,
      client_phone: data.phone,
      client_city: data.city || 'Casablanca',
      client_street: data.street || '',
      client_apartment: data.apartment || '',
      client_address: fullAddress,
      status: 'Pending',
      category: 'Sneakers',
      total_amount: cartTotal,
      payment_method: 'Cash On Delivery',
      notes: 'Commande passée via le panier en ligne (Paiement à la livraison)',
      items: rawCart.map(item => ({
        name: escapeHtml(item.name || 'Chaussure CasaShoes'),
        size: item.size || '42',
        quantity: item.quantity || item.qty || 1,
        price: item.price || cartTotal,
        image: item.image || 'images/af1_red_outline_pair.jpg'
      }))
    };

    // --- Back-End Cloudflare Turnstile Verification & Order Processing ---
    const orderPayload = {
      'cf-turnstile-response': data['cf-turnstile-response'],
      order: adminOrder,
      items: rawCart,
      authUserId: authUserId
    };

    let serverProcessed = false;
    let backendMissing = false; // true only when no serverless backend exists (e.g. static local preview)
    try {
      // 1. Vercel / Node serverless endpoint /api/create-order
      let backendRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      }).catch(() => null);

      // 2. Fallback to PHP endpoint if a PHP server is used
      if (backendRes && backendRes.status === 404) {
        backendRes = await fetch('/api/create-order.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload)
        }).catch(() => null);
      }

      if (!backendRes || backendRes.status === 404 || backendRes.status === 405) {
        backendMissing = true;
      } else {
        let result = null;
        try { result = await backendRes.json(); } catch (e) { result = null; }

        if (!result || !result.success) {
          const msg = (result && result.message) || 'La vérification de sécurité a échoué. Veuillez réessayer.';
          console.warn('[Checkout] Le serveur a rejeté la commande:', backendRes.status, result);
          const turnstileErr = $('turnstile-error');
          if (turnstileErr) {
            turnstileErr.textContent = msg;
            turnstileErr.hidden = false;
          }
          showOrderSubmissionError(data, cartTotal, rawCart, msg);
          if (window.turnstile) {
            try { window.turnstile.reset(); } catch (e) {}
          }
          return;
        }
        serverProcessed = true;
      }
    } catch (apiErr) {
      console.warn('[Checkout] Erreur d\'appel API backend:', apiErr);
    }

    // Direct client-side Supabase write if running without serverless backend (e.g. static local file preview)
    if (!serverProcessed && backendMissing && window.sbClient) {
      try {
        const { error: orderErr } = await window.sbClient
          .from('orders')
          .insert({
            id: orderId,
            customer_id: authUserId,
            customer_name: adminOrder.client_name,
            customer_phone: adminOrder.client_phone,
            customer_city: adminOrder.client_city,
            customer_address: adminOrder.client_address,
            customer_notes: adminOrder.notes,
            total_amount: cartTotal,
            status: 'pending',
            payment_method: 'cod'
          });

        if (orderErr) {
          console.error('[Checkout] Supabase orders insert error:', orderErr);
          showOrderSubmissionError(data, cartTotal, rawCart, orderErr.message);
          return;
        }

        if (rawCart.length > 0) {
          const orderItems = rawCart.map(item => ({
            order_id: orderId,
            product_id: Number(item.id) || 1,
            product_name: escapeHtml(item.name || 'Chaussure CasaShoes'),
            product_price: Number(item.price) || 199,
            size: String(item.size || '42'),
            quantity: Number(item.quantity || item.qty || 1),
            image: item.image || ''
          }));

          const { error: itemsErr } = await window.sbClient
            .from('order_items')
            .insert(orderItems);

          if (itemsErr) {
            console.warn('[Checkout] Supabase order_items error:', itemsErr);
          }
        }
      } catch (sbErr) {
        console.error('[Checkout] Supabase push fatal error:', sbErr);
        showOrderSubmissionError(data, cartTotal, rawCart, 'Problème de connexion au serveur.');
        return;
      }
    }

    // Save into local admin orders cache & customer account
    try {
      if (accountApi && accountApi.addOrder) {
        accountApi.addOrder({
          id: orderId,
          date: new Date().toLocaleDateString('fr-MA', { month: 'short', day: 'numeric', year: 'numeric' }),
          status: 'pending',
          total: cartTotal,
          address: fullAddress,
          items: rawCart
        });
      }

      const existing = JSON.parse(localStorage.getItem('casashoes_admin_orders') || '[]');
      existing.unshift(adminOrder);
      localStorage.setItem('casashoes_admin_orders', JSON.stringify(existing));
      localStorage.setItem('casashoes_last_placed_order', JSON.stringify(adminOrder));

      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel('casashoes_realtime_orders');
        bc.postMessage({ type: 'NEW_ORDER', order: adminOrder });
      }
    } catch (e) {
      console.warn('[Checkout] Local storage sync error:', e);
    }

    // Advance to confirmation screen
    setStep('confirm');
    runConfirmAnimation(data);
  }

  function showOrderSubmissionError(data, cartTotal, items, errorMsg) {
    const itemsText = items.map(it => `${it.name || 'Paire'} (Taille ${it.size || '42'} x${it.quantity || 1})`).join(', ');
    const waText = encodeURIComponent(
      `Salam CasaShoes, je souhaite confirmer ma commande:\n` +
      `- Nom: ${data.firstname} ${data.lastname}\n` +
      `- Téléphone: ${data.phone}\n` +
      `- Ville: ${data.city}\n` +
      `- Adresse: ${data.street} ${data.apartment}\n` +
      `- Articles: ${itemsText}\n` +
      `- Total: ${cartTotal} DH (Paiement à la livraison)`
    );
    const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${waText}`;

    let errorBanner = $('checkout-submit-error');
    if (!errorBanner) {
      errorBanner = document.createElement('div');
      errorBanner.id = 'checkout-submit-error';
      errorBanner.className = 'checkout-error-banner';
      const form = $('checkout-form');
      if (form) form.prepend(errorBanner);
    }

    errorBanner.innerHTML = `
      <div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:12px;padding:12px 14px;margin-bottom:16px;color:#991B1B;font-size:13px;line-height:1.5;">
        <p style="font-weight:700;margin-bottom:4px;">⚠️ Problème d'enregistrement</p>
        <p style="margin-bottom:8px;">La commande n'a pas pu être validée sur le serveur (${escapeHtml(errorMsg || 'Erreur réseau')}).</p>
        <a href="${waUrl}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;background:#25D366;color:#fff;font-weight:700;padding:8px 14px;border-radius:8px;text-decoration:none;font-size:12px;">
          <span>Commander en 1-clic via WhatsApp (${WHATSAPP_DISPLAY})</span>
          <span>→</span>
        </a>
      </div>
    `;
    errorBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* --- Confirmation animation sequence --- */
  function runConfirmAnimation(data) {
    const stage = $('confirm-anim-stage');
    const title = $('confirm-title');
    const sub = $('confirm-sub');
    const details = $('confirm-details');
    const continueBtn = $('confirm-continue-btn');
    if (!stage) return;

    clearTimers();

    // Reset to scene 1
    stage.classList.remove('scene-pack', 'scene-ship', 'scene-done');
    if (details) details.hidden = true;
    if (continueBtn) continueBtn.hidden = true;
    if (title) title.textContent = 'Packing your order…';
    if (sub) sub.textContent = 'Placing your shoes safely in the box.';

    // Force reflow so the restart of scoped CSS animations is guaranteed.
    void stage.offsetWidth;
    stage.classList.add('scene-pack');

    sceneTimers.push(setTimeout(() => {
      stage.classList.remove('scene-pack');
      stage.classList.add('scene-ship');
      if (title) title.textContent = 'On its way!';
      if (sub) sub.textContent = `Hi ${escapeText(data.firstname) || 'there'}, your order just left our warehouse.`;
    }, 1500));

    sceneTimers.push(setTimeout(() => {
      stage.classList.remove('scene-ship');
      stage.classList.add('scene-done');
      if (title) title.textContent = 'Order Confirmed';
      if (sub) sub.textContent = 'Thank you for shopping with CasaShoes!';
      if (details) details.hidden = false;
      if (continueBtn) continueBtn.hidden = false;

      const cartApi = window.NEXSOLE && window.NEXSOLE.cart;
      if (cartApi && cartApi.clearCart) cartApi.clearCart();
    }, 3400));
  }

  function escapeText(str) {
    return (str || '').replace(/[<>&]/g, '');
  }

  function finishAndClose() {
    const cartApi = window.NEXSOLE && window.NEXSOLE.cart;
    if (cartApi) cartApi.closeCart();
    clearTimers();
    setTimeout(() => setStep('cart'), 350);
    const form = $('checkout-form');
    if (form) form.reset();
    FIELDS.forEach(clearError);
  }

  const CITIES_LIST = [
    "Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Meknès", "Salé",
    "Oujda", "Kénitra", "Tétouan", "Safi", "Essaouira", "El Jadida", "Nador", "Al Hoceïma",
    "Chefchaouen", "Dakhla", "Laâyoune", "Mohammedia", "Taza", "Khouribga", "Béni Mellal",
    "Settat", "Berrechid", "Errachidia", "Ouarzazate", "Taroudant", "Guelmim", "Tiznit",
    "Nakhila", "Fnideq", "M'diq", "Asilah", "Larache", "Khénifra", "Midelt", "Sefrou",
    "Tiflet", "Khémisset", "Sidi Kacem", "Sidi Slimane", "El Kelaâ des Sraghna",
    "Benguerir", "Oued Zem", "Fquih Ben Salah", "Oualidia", "Tan-Tan", "Smara", "Boujdour"
  ];

  function autoFillCityDetails(cityName) {
    if (!cityName) return;
    const key = cityName.toLowerCase().trim();
    const info = CITY_REGION_MAP[key];
    if (info) {
      const regionEl = $('checkout-region');
      const postalEl = $('checkout-postal');
      if (regionEl) regionEl.value = info.region;
      if (postalEl && !postalEl.value.trim()) postalEl.value = info.postal;
    }
  }

  function initCityAutocomplete() {
    const input = $('checkout-city');
    const wrapper = $('city-autocomplete-wrapper');
    const toggleBtn = $('city-dropdown-toggle');
    const dropdown = $('city-autocomplete-dropdown');
    const optionsList = $('city-options-list');

    if (!input || !dropdown || !optionsList) return;

    let highlightedIndex = -1;

    function openDropdown() {
      dropdown.hidden = false;
      wrapper?.classList.add('is-open');
    }

    function closeDropdown() {
      dropdown.hidden = true;
      wrapper?.classList.remove('is-open');
      highlightedIndex = -1;
    }

    function selectCity(city) {
      input.value = city;
      clearError('city');
      autoFillCityDetails(city);
      closeDropdown();
    }

    function renderOptions(query = '') {
      const q = query.trim().toLowerCase();
      let matches = CITIES_LIST;

      if (q) {
        matches = CITIES_LIST.filter(city => city.toLowerCase().includes(q));
      }

      if (matches.length === 0) {
        optionsList.innerHTML = `<div class="city-option-empty">Aucune ville trouvée pour "${escapeText(query)}"</div>`;
        openDropdown();
        return;
      }

      optionsList.innerHTML = matches.map((city, idx) => {
        let label = city;
        if (q) {
          const startIdx = city.toLowerCase().indexOf(q);
          if (startIdx > -1) {
            const before = city.substring(0, startIdx);
            const match = city.substring(startIdx, startIdx + q.length);
            const after = city.substring(startIdx + q.length);
            label = `${before}<span class="city-match-highlight">${match}</span>${after}`;
          }
        }
        return `
          <div class="city-option-item ${idx === highlightedIndex ? 'highlighted' : ''}" data-city="${city}">
            <span>${label}</span>
          </div>
        `;
      }).join('');

      optionsList.querySelectorAll('.city-option-item').forEach(item => {
        item.addEventListener('click', () => {
          selectCity(item.dataset.city);
        });
      });

      openDropdown();
    }

    input.addEventListener('focus', () => {
      renderOptions(input.value);
    });

    input.addEventListener('input', () => {
      renderOptions(input.value);
      autoFillCityDetails(input.value);
    });

    toggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dropdown.hidden) {
        input.focus();
        renderOptions(input.value);
      } else {
        closeDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (!wrapper?.contains(e.target)) {
        closeDropdown();
      }
    });

    input.addEventListener('keydown', (e) => {
      const items = optionsList.querySelectorAll('.city-option-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightedIndex = (highlightedIndex + 1) % Math.max(1, items.length);
        renderOptions(input.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightedIndex = (highlightedIndex - 1 + items.length) % Math.max(1, items.length);
        renderOptions(input.value);
      } else if (e.key === 'Enter') {
        if (!dropdown.hidden && highlightedIndex > -1 && items[highlightedIndex]) {
          e.preventDefault();
          selectCity(items[highlightedIndex].dataset.city);
        }
      } else if (e.key === 'Escape') {
        closeDropdown();
      }
    });
  }

  /* --- Init --- */
  function init() {
    $('cart-checkout-btn')?.addEventListener('click', goToCheckout);
    $('checkout-back-btn')?.addEventListener('click', backToCart);
    $('checkout-form')?.addEventListener('submit', handleSubmit);
    $('confirm-continue-btn')?.addEventListener('click', finishAndClose);

    FIELDS.forEach(name => {
      $(`checkout-${name}`)?.addEventListener('input', () => clearError(name));
      $(`checkout-${name}`)?.addEventListener('change', () => clearError(name));
    });

    initCityAutocomplete();
  }

  window.NEXSOLE = window.NEXSOLE || {};
  window.NEXSOLE.checkout = { init, goToCheckout, backToCart };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
