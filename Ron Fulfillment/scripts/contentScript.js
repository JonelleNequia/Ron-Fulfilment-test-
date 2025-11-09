(() => {
  const SELECTED_ORDER_KEY = 'ronSelectedOrder';
  const BUTTON_CLASS = 'ron-fulfillment-select-btn';
  const HIGHLIGHT_CLASS = 'ron-fulfillment-card-selected';
  const TOAST_ID = 'ron-fulfillment-toast';
  const HELPER_BADGE_ID = 'ron-fulfillment-helper';
  const SCAN_INTERVAL_MS = 2000;

  const ORDER_CARD_SELECTORS = [
    '[data-test-id="order-card"]',
    '[data-testid="order-card"]',
    '[data-test-id*="order-card"]',
    '[data-testid*="order-card"]',
    'article[data-test-id="order-card"]',
    'article[data-test-testid="order-card"]',
    'div[data-order-id]',
    'section[data-order-id]',
    'article[data-order-id]',
    'li[data-order-id]',
    'div[data-receipt-id]',
    'section[data-receipt-id]',
    'article[data-receipt-id]',
    'li[data-receipt-id]',
    '[data-order-card]',
    'div.panel-body',
    'article[class*="order-card"]',
    'li[class*="order-card"]',
    'section[class*="order-card"]'
  ];

  const ORDER_CHECKBOX_SELECTORS = [
    'input[type="checkbox"][data-order-id]',
    'input[type="checkbox"][data-receipt-id]',
    'input[type="checkbox"][name*="order"]',
    'input[type="checkbox"][aria-label*="order"]',
    '.wt-checkbox input[type="checkbox"]',
    '.order-card input[type="checkbox"]',
    '.panel-body input[type="checkbox"]'
  ];

  const ORDER_SCOPE_SELECTORS = [
    '[data-order-card]',
    '[data-order-id]',
    '[data-receipt-id]',
    'article[data-test-id="order-card"]',
    'article[data-testid="order-card"]',
    'section[data-test-id="order-card"]',
    'section[data-testid="order-card"]',
    '.wt-card',
    '.panel',
    '.panel-body',
    '.panel-default',
    '.order-card',
    '.purchase-card',
    'li',
    'article',
    'section'
  ];

  const CUSTOMER_NAME_SELECTORS = [
    '[data-test-id="buyer-name"]',
    '[data-testid="buyer-name"]',
    '[data-test="buyer-name"]',
    '[data-selector="buyer-name"]',
    '[data-test-selector="buyer-name"]',
    'a[href*="/people/"] strong',
    '.buyer-name',
    '.order-card-buyer',
    '.wt-text-truncate strong',
    '.panel-body .wt-text-heading-01',
    '.panel-body .wt-text-title-01',
    '.panel-body .buyer-info strong',
    '.panel-body [class*="buyer"] strong',
    'header h3',
    'header h2',
    '.card-header h3',
    '.card-header h2'
  ];

  const ADDRESS_SELECTORS = [
    '[data-test-id="shipping-address"]',
    '[data-testid="shipping-address"]',
    '[data-test="shipping-address"]',
    '[data-selector="shipping-address"]',
    '[data-test-selector="shipping-address"]',
    '.shipping-address',
    '.address',
    '.address__content',
    '.full-address',
    '.panel-body address',
    '.panel-body .wt-text-caption',
    'address',
    'section[data-test-id="shipping-address-container"]'
  ];

  const LISTING_TITLE_SELECTORS = [
    '[data-test-id="listing-title"]',
    '[data-testid="listing-title"]',
    '.listing-title',
    '.order-items h4',
    '.order-items h3',
    '.wt-text-caption'
  ];

  const VARIATION_SELECTORS = [
    '[data-test-id="variation"]',
    '[data-testid="variation"]',
    '[data-test*="variation"]',
    '.order-card-variation',
    '.variation',
    '.variation-row',
    '.listing-variation',
    '.panel-body [class*="variation"]',
    '.wt-grid__item .wt-text-caption',
    '.order-item-details li',
    '.item-variation',
    '.ui-toolkit .list-unstyled',
    '.ui-toolkit .list-unstyled li'
  ];

  const IMAGE_SELECTORS = [
    '[data-test-id="listing-image"] img',
    'img[data-test-id="listing-image"]',
    'img[data-testid="listing-image"]',
    '.listing-card img',
    '.order-items img',
    'img'
  ];

  const ORDER_ID_SELECTORS = [
    '[data-test-id="order-id"]',
    '[data-testid="order-id"]',
    '[data-test="order-id"]',
    '[data-test-id="receipt-id"]',
    '[data-testid="receipt-id"]',
    '[data-receipt-id]'
  ];

  const SECTION_BREAKERS = ['tracking', 'message', 'download', 'refund', 'item', 'items', 'contact', 'order', 'mark as', 'dispatch'];

  let highlightedCard = null;
  let observer = null;
  let scanIntervalId = null;

  // Polyfill :has and :contains selectors for older querySelector implementations.
  const HAS_SUPPORT = CSS?.supports?.('selector(:has(*))');

  function cssContains(selectorText) {
    if (!selectorText.includes(':contains(')) {
      return selectorText;
    }

    // Basic fallback: strip :contains because querySelector doesn't support it.
    return selectorText.replace(/:contains\([^)]*\)/g, '');
  }

  function injectStyles() {
    if (document.getElementById('ron-fulfillment-style')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'ron-fulfillment-style';
    style.textContent = `
      .${BUTTON_CLASS} {
        margin-top: 8px;
        padding: 6px 10px;
        background-color: #f1641e;
        border: none;
        border-radius: 4px;
        color: #fff;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .${BUTTON_CLASS}:hover {
        background-color: #c85112;
      }

      .${BUTTON_CLASS}:focus-visible {
        outline: 2px solid #1a74e2;
        outline-offset: 2px;
      }

      .${HIGHLIGHT_CLASS} {
        outline: 2px solid #1a74e2;
        border-radius: 6px;
      }

      #${TOAST_ID} {
        position: fixed;
        z-index: 2147483647;
        top: 16px;
        right: 16px;
        padding: 12px 16px;
        background: #1f2937;
        color: #fff;
        border-radius: 6px;
        font-size: 14px;
        box-shadow: 0 6px 20px rgb(0 0 0 / 0.2);
        opacity: 0;
        transform: translateY(-10px);
        transition: opacity 0.2s ease, transform 0.2s ease;
        pointer-events: none;
      }

      #${TOAST_ID}.visible {
        opacity: 1;
        transform: translateY(0);
      }

      #${HELPER_BADGE_ID} {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 2147483647;
        display: flex;
        flex-direction: column;
        gap: 2px;
        align-items: flex-start;
        border: none;
        border-radius: 18px;
        padding: 12px 16px;
        background: #0f172a;
        color: #f8fafc;
        box-shadow: 0 22px 40px rgb(15 23 42 / 0.35);
        font-family: inherit;
        font-size: 13px;
        cursor: pointer;
      }

      #${HELPER_BADGE_ID}[data-state='selected'] {
        background: #0f766e;
      }

      #${HELPER_BADGE_ID} .ron-helper__title {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        opacity: 0.7;
      }

      #${HELPER_BADGE_ID} .ron-helper__hint {
        font-size: 13px;
        font-weight: 600;
      }

      #${HELPER_BADGE_ID}[data-state='selected'] .ron-helper__hint {
        opacity: 0.95;
      }
    `;

    document.head.appendChild(style);
  }

  function showToast(message) {
    let toast = document.getElementById(TOAST_ID);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = TOAST_ID;
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('visible');

    setTimeout(() => {
      toast.classList.remove('visible');
    }, 2200);
  }

  function renderHelperBadge() {
    let badge = document.getElementById(HELPER_BADGE_ID);
    if (badge) {
      return badge;
    }

    badge = document.createElement('button');
    badge.type = 'button';
    badge.id = HELPER_BADGE_ID;
    badge.dataset.state = 'idle';

    const title = document.createElement('span');
    title.className = 'ron-helper__title';
    title.textContent = 'Ron Fulfillment';

    const hint = document.createElement('span');
    hint.className = 'ron-helper__hint';
    hint.dataset.role = 'hint';
    hint.textContent = 'Select any order card to capture.';

    badge.append(title, hint);
    badge.addEventListener('click', () => {
      showToast('Scroll to an Etsy order and press “Select this order”.');
    });

    document.body.appendChild(badge);
    return badge;
  }

  function updateHelperBadge(state = 'idle') {
    const badge = renderHelperBadge();
    badge.dataset.state = state === 'selected' ? 'selected' : 'idle';
    const hint = badge.querySelector('[data-role="hint"]');
    if (hint) {
      hint.textContent =
        state === 'selected'
          ? 'Order staged. Review it inside the Ron Fulfillment panel.'
          : 'Select any order card to capture.';
    }
  }

  function hashString(input) {
    let hash = 0;
    if (!input) {
      return '';
    }
    for (let i = 0; i < input.length; i += 1) {
      hash = (hash << 5) - hash + input.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }
    return `rf_${Math.abs(hash)}`;
  }

  function escapeAttr(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') {
      return window.CSS.escape(value);
    }
    return value.replace(/"/g, '\\"');
  }

  function getCleanText(element) {
    if (!element) {
      return '';
    }
    return element.innerText
      ? element.innerText.replace(/\s+/g, ' ').trim()
      : element.textContent.replace(/\s+/g, ' ').trim();
  }

  function getMultilineText(element) {
    if (!element) {
      return '';
    }
    const text = element.innerText || element.textContent || '';
    return text
      .split(/\n|<br\s*\/?>/gi)
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join('\n');
  }

  function getOrderScope(card) {
    if (!card?.closest) {
      return card;
    }
    for (const selector of ORDER_SCOPE_SELECTORS) {
      try {
        const scope = card.closest(selector);
        if (scope) {
          return scope;
        }
      } catch (error) {
        // ignore invalid selectors
      }
    }
    return card;
  }

  function getSearchRoots(card) {
    const roots = [];
    const seen = new Set();

    function addRoot(node) {
      if (node && node instanceof HTMLElement && !seen.has(node)) {
        seen.add(node);
        roots.push(node);
      }
    }

    const scope = getOrderScope(card);
    addRoot(scope);
    addRoot(card);
    if (card?.closest) {
      addRoot(card.closest('[data-order-card-root]'));
      addRoot(card.closest('.panel'));
      addRoot(card.closest('.panel-body'));
      addRoot(card.closest('article'));
      addRoot(card.closest('section'));
      addRoot(card.closest('li'));
    }

    return roots;
  }

  function getTextLines(card) {
    const textSource = getOrderScope(card);
    const raw = textSource?.innerText || textSource?.textContent || '';
    return raw
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }

  function isSectionBreaker(line) {
    if (!line) {
      return true;
    }
    const lower = line.toLowerCase();
    return SECTION_BREAKERS.some((breaker) => lower.includes(breaker));
  }

  function fallbackCustomerFromText(lines) {
    const buyerLine = lines.find((line) => /^buyer\b|customer\b/i.test(line));
    if (buyerLine) {
      const normalized = buyerLine.replace(/^(buyer|customer)[:\s-]*/i, '').trim();
      if (normalized) {
        return normalized;
      }
    }
    const shipIndex = lines.findIndex((line) => /ship\s+to/i.test(line));
    if (shipIndex >= 0 && shipIndex + 1 < lines.length) {
      const candidate = lines[shipIndex + 1];
      if (candidate && !isSectionBreaker(candidate)) {
        return candidate;
      }
    }
    return '';
  }

  function fallbackAddressFromText(lines) {
    const addressIndex = lines.findIndex((line) => /ship\s+to|shipping\s+address/i.test(line));
    if (addressIndex === -1) {
      return '';
    }
    const collected = [];
    for (let i = addressIndex + 1; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line || isSectionBreaker(line)) {
        break;
      }
      collected.push(line);
      if (collected.length >= 6) {
        break;
      }
    }
    return collected.join('\n');
  }

  function queryFirst(card, selectors, { multiline = false } = {}) {
    const roots = getSearchRoots(card);
    for (const root of roots) {
      for (const selector of selectors) {
        const normalizedSelector = HAS_SUPPORT ? selector : cssContains(selector);
        let element = null;
        try {
          element = root.querySelector(normalizedSelector);
        } catch (error) {
          // ignore malformed selectors
        }
        if (element) {
          const value = multiline ? getMultilineText(element) : getCleanText(element);
          if (value) {
            return value;
          }
        }
      }
    }
    return '';
  }

  function queryImage(card) {
    const roots = getSearchRoots(card);
    for (const root of roots) {
      for (const selector of IMAGE_SELECTORS) {
        try {
          const el = root.querySelector(selector);
          if (el && el.src) {
            return el.src;
          }
          if (el) {
            const src = el.getAttribute('src') || el.getAttribute('data-src');
            if (src) {
              return src;
            }
          }
        } catch (error) {
          // ignore
        }
      }
    }
    return '';
  }

  function getCardFingerprint(card) {
    if (!card) {
      return '';
    }

    if (card.dataset.ronFingerprint) {
      return card.dataset.ronFingerprint;
    }

    const directId =
      card.getAttribute('data-order-id') ||
      card.dataset.orderId ||
      card.getAttribute('data-receipt-id') ||
      card.dataset.receiptId ||
      card.getAttribute('id');

    if (directId) {
      card.dataset.ronFingerprint = directId;
      return directId;
    }

    const snippet = getCleanText(card).slice(0, 80);
    const fingerprint = hashString(snippet);
    card.dataset.ronFingerprint = fingerprint;
    return fingerprint;
  }

  function extractOrderDetails(card) {
    const customerNameRaw = queryFirst(card, CUSTOMER_NAME_SELECTORS);
    const addressRaw = queryFirst(card, ADDRESS_SELECTORS, { multiline: true });
    const listingTitle = queryFirst(card, LISTING_TITLE_SELECTORS);
    const listingImage = queryImage(card);
    const variationText = queryFirst(card, VARIATION_SELECTORS, { multiline: true });
    const orderId = queryFirst(card, ORDER_ID_SELECTORS) || card.getAttribute('data-order-id') || card.dataset.orderId || '';

    const lines = getTextLines(card);
    const customerName = customerNameRaw || fallbackCustomerFromText(lines);
    const shippingAddress = addressRaw || fallbackAddressFromText(lines);

    return {
      orderId: orderId || null,
      customerName: customerName || null,
      shippingAddress: shippingAddress || null,
      listingTitle: listingTitle || null,
      listingImage: listingImage || null,
      variation: variationText || null
    };
  }

  function isPayloadValid(details) {
    return Boolean(details.customerName && details.shippingAddress && details.listingImage);
  }

  function sendMessage(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(payload, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(response || { ok: false, error: 'No response' });
      });
    });
  }

  async function saveSelection(card) {
    const details = extractOrderDetails(card);
    const fingerprint = getCardFingerprint(card);

    const payload = {
      ...details,
      cardFingerprint: fingerprint,
      capturedAt: new Date().toISOString(),
      sourceUrl: window.location.href
    };

    const response = await sendMessage({ type: 'RON_SET_SELECTED_ORDER', payload });

    if (response.ok) {
      highlightCard(card);
      if (isPayloadValid(details)) {
        showToast('Order sent to Ron Fulfillment panel.');
      } else {
        showToast('Order captured but double-check missing fields in the popup.');
      }
    } else {
      showToast('Unable to store the order. Please retry.');
    }
  }

  function highlightCard(cardOrFingerprint) {
    let card = cardOrFingerprint;
    if (typeof cardOrFingerprint === 'string') {
      const selector = `[data-ron-fingerprint="${escapeAttr(cardOrFingerprint)}"]`;
      card = document.querySelector(selector);
    }

    if (highlightedCard && highlightedCard !== card) {
      highlightedCard.classList.remove(HIGHLIGHT_CLASS);
    }

    if (card) {
      card.classList.add(HIGHLIGHT_CLASS);
      highlightedCard = card;
      updateHelperBadge('selected');
    }
  }

  function clearHighlight() {
    if (highlightedCard) {
      highlightedCard.classList.remove(HIGHLIGHT_CLASS);
      highlightedCard = null;
    }
    updateHelperBadge('idle');
  }

  async function clearStoredSelectionIfMatches(card) {
    const fingerprint = getCardFingerprint(card);
    const response = await sendMessage({ type: 'RON_GET_SELECTION' });
    if (response.ok && response.data?.cardFingerprint === fingerprint) {
      await sendMessage({ type: 'RON_CLEAR_SELECTION' });
      clearHighlight();
      showToast('Selection cleared.');
      return true;
    }
    return false;
  }

  function findOrderCheckbox(card) {
    for (const selector of ORDER_CHECKBOX_SELECTORS) {
      try {
        const checkbox = card.querySelector(selector);
        if (checkbox) {
          return checkbox;
        }
      } catch (error) {
        // ignore selector errors
      }
    }
    return null;
  }

  function bindCheckbox(card) {
    const checkbox = findOrderCheckbox(card);
    if (!checkbox || checkbox.dataset.ronCheckboxBound === 'true') {
      return;
    }

    checkbox.addEventListener('change', async () => {
      if (checkbox.checked) {
        await saveSelection(card);
      } else {
        await clearStoredSelectionIfMatches(card);
      }
    });

    checkbox.dataset.ronCheckboxBound = 'true';
  }

  function addButton(card) {
    if (!card || card.dataset.ronButtonAttached === 'true') {
      return;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;
    button.textContent = 'Select this order';

    button.addEventListener('click', (event) => {
      event.stopPropagation();
      event.preventDefault();
      saveSelection(card);
    });

    // Try to place button near shipping controls or footer; fallback to append.
    const target =
      card.querySelector('[data-test-id="order-actions"]') ||
      card.querySelector('[data-testid="order-actions"]') ||
      card.querySelector('footer') ||
      card;

    target.appendChild(button);
    card.dataset.ronButtonAttached = 'true';
    getCardFingerprint(card); // ensure fingerprint cached
  }

  function scanForOrderCards(root = document) {
    const cards = new Set();
    for (const selector of ORDER_CARD_SELECTORS) {
      try {
        const matches = root.querySelectorAll(selector);
        matches.forEach((card) => cards.add(card));
      } catch (error) {
        // ignore invalid selectors
      }
    }
    cards.forEach((card) => {
      addButton(card);
      bindCheckbox(card);
    });
  }

  async function restoreSelection() {
    try {
      const response = await sendMessage({ type: 'RON_GET_SELECTION' });
      if (response.ok && response.data?.cardFingerprint) {
        updateHelperBadge('selected');
        // Delay to ensure nodes exist
        setTimeout(() => highlightCard(response.data.cardFingerprint), 200);
      } else {
        updateHelperBadge('idle');
      }
    } catch (error) {
      updateHelperBadge('idle');
      console.warn('Ron Fulfillment: unable to restore selection', error);
    }
  }

  function observeMutations() {
    if (observer) {
      return;
    }

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) {
            return;
          }
          scanForOrderCards(node);
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  function startAutoScan() {
    if (scanIntervalId) {
      return;
    }
    scanIntervalId = window.setInterval(() => {
      scanForOrderCards();
    }, SCAN_INTERVAL_MS);
  }

  function stopAutoScan() {
    if (!scanIntervalId) {
      return;
    }
    window.clearInterval(scanIntervalId);
    scanIntervalId = null;
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      stopAutoScan();
    } else {
      scanForOrderCards();
      startAutoScan();
    }
  }

  function bindStorageListener() {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') {
        return;
      }
      if (Object.hasOwn(changes, SELECTED_ORDER_KEY)) {
        const { newValue } = changes[SELECTED_ORDER_KEY];
        if (newValue?.cardFingerprint) {
          highlightCard(newValue.cardFingerprint);
        } else {
          clearHighlight();
        }
      }
    });
  }

  function init() {
    injectStyles();
    renderHelperBadge();
    updateHelperBadge('idle');
    scanForOrderCards();
    observeMutations();
    startAutoScan();
    restoreSelection();
    bindStorageListener();
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
