const SELECTED_ORDER_KEY = 'ronSelectedOrder';
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="16" fill="%23f1f5f9"/><path d="M26 60l12-14 11 10 12-16 16 20H26z" fill="%23d2d8e6"/><circle cx="40" cy="34" r="8" fill="%23d2d8e6"/></svg>';

const refs = {
  emptyState: document.getElementById('emptyState'),
  details: document.getElementById('orderDetails'),
  listingImage: document.getElementById('listingImage'),
  listingTitle: document.getElementById('listingTitle'),
  customerName: document.getElementById('customerName'),
  orderId: document.getElementById('orderId'),
  variationBlock: document.getElementById('variationBlock'),
  variation: document.getElementById('variation'),
  shippingAddress: document.getElementById('shippingAddress'),
  capturedAt: document.getElementById('capturedAt'),
  sourceUrl: document.getElementById('sourceUrl'),
  statusTag: document.getElementById('statusTag'),
  submitBtn: document.getElementById('submitBtn'),
  clearBtn: document.getElementById('clearBtn'),
  flash: document.getElementById('flash'),
  addressBadge: document.getElementById('addressBadge'),
  refreshBtn: document.getElementById('refreshBtn'),
  quality: {
    customer: document.getElementById('qualityCustomer'),
    address: document.getElementById('qualityAddress'),
    image: document.getElementById('qualityImage')
  }
};

let currentOrder = null;
let flashTimer = null;

function sendMessage(payload) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(payload, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      resolve(response);
    });
  });
}

function setStatusPill(hasOrder) {
  if (!refs.statusTag) {
    return;
  }
  refs.statusTag.dataset.state = hasOrder ? 'ready' : 'idle';
  refs.statusTag.textContent = hasOrder ? 'Order staged' : 'Waiting for selection';
}

function updateAddressBadge(hasAddress) {
  if (!refs.addressBadge) {
    return;
  }
  refs.addressBadge.dataset.state = hasAddress ? 'complete' : 'missing';
  refs.addressBadge.textContent = hasAddress ? 'Complete' : 'Required';
}

function setQualityItem(element, ready, missingHint) {
  if (!element) {
    return;
  }
  element.dataset.state = ready ? 'ok' : 'missing';
  const hint = element.querySelector('[data-role="hint"]');
  if (hint) {
    hint.textContent = ready ? 'Ready for fulfillment' : missingHint;
  }
}

function updateQualityIndicators(order) {
  const hasCustomer = Boolean(order?.customerName);
  const hasAddress = Boolean(order?.shippingAddress);
  const hasImage = Boolean(order?.listingImage);
  const hasVariation = Boolean(order?.variation);

  setQualityItem(refs.quality.customer, hasCustomer, 'Capture the buyer name on Etsy.');
  setQualityItem(refs.quality.address, hasAddress, 'Provide the full shipping destination.');
  setQualityItem(refs.quality.image, hasImage, 'Select an order card with a listing preview.');

  if (refs.variationBlock) {
    refs.variationBlock.hidden = !hasVariation;
    refs.variation.textContent = hasVariation ? order.variation : '';
  }
}

function setRefreshing(state) {
  if (!refs.refreshBtn) {
    return;
  }
  refs.refreshBtn.disabled = state;
  refs.refreshBtn.textContent = state ? 'Refreshing…' : 'Refresh';
}

function toggleState(order) {
  currentOrder = order || null;
  const hasOrder = Boolean(order);

  refs.emptyState.classList.toggle('hidden', hasOrder);
  refs.details.classList.toggle('hidden', !hasOrder);
  refs.clearBtn.disabled = !hasOrder;
  refs.submitBtn.disabled = !hasOrder;

  setStatusPill(hasOrder);
  updateQualityIndicators(order);
  updateAddressBadge(Boolean(order?.shippingAddress));

  if (!hasOrder) {
    refs.listingImage.src = PLACEHOLDER_IMAGE;
    refs.listingTitle.textContent = '';
    refs.customerName.textContent = '';
    refs.orderId.textContent = '';
    refs.shippingAddress.textContent = '';
    refs.capturedAt.textContent = '–';
    refs.sourceUrl.textContent = 'Unavailable';
    refs.sourceUrl.href = '#';
    refs.sourceUrl.classList.add('disabled');
    return;
  }

  refs.listingImage.src = order.listingImage || PLACEHOLDER_IMAGE;
  refs.listingTitle.textContent = order.listingTitle || 'Listing title unavailable';
  refs.customerName.textContent = order.customerName || 'Customer name missing';
  refs.orderId.textContent = order.orderId ? `Order ID: ${order.orderId}` : '';
  refs.shippingAddress.textContent = order.shippingAddress || 'No address captured yet.';
  if (refs.variationBlock) {
    const hasVariation = Boolean(order.variation);
    refs.variationBlock.hidden = !hasVariation;
    refs.variation.textContent = hasVariation ? order.variation : '';
  }

  const capturedDate = order.capturedAt ? new Date(order.capturedAt) : null;
  refs.capturedAt.textContent = capturedDate ? capturedDate.toLocaleString() : '–';

  if (order.sourceUrl) {
    refs.sourceUrl.href = order.sourceUrl;
    refs.sourceUrl.textContent = 'Open order page';
    refs.sourceUrl.classList.remove('disabled');
  } else {
    refs.sourceUrl.href = '#';
    refs.sourceUrl.textContent = 'Unavailable';
    refs.sourceUrl.classList.add('disabled');
  }
}

function showFlash(message, variant = 'info') {
  if (!refs.flash) {
    return;
  }

  refs.flash.dataset.variant = variant;
  refs.flash.classList.remove('hidden');
  refs.flash.textContent = message;

  if (flashTimer) {
    clearTimeout(flashTimer);
  }

  flashTimer = setTimeout(() => {
    refs.flash.classList.add('hidden');
  }, 2600);
}

async function loadOrder(options = {}) {
  const { silent = false } = options;
  if (!silent) {
    setRefreshing(true);
  }

  try {
    const response = await sendMessage({ type: 'RON_GET_SELECTION' });
    if (response?.ok) {
      toggleState(response.data ?? null);
      if (!silent) {
        showFlash(response.data ? 'Selection refreshed.' : 'Waiting for a new selection.');
      }
    } else {
      toggleState(null);
      showFlash(response?.error || 'Unable to fetch the selection.', 'error');
    }
  } catch (error) {
    toggleState(null);
    showFlash(error.message || 'Unable to load selection', 'error');
  } finally {
    if (!silent) {
      setRefreshing(false);
    }
  }
}

async function clearSelection() {
  try {
    const response = await sendMessage({ type: 'RON_CLEAR_SELECTION' });
    if (response?.ok) {
      toggleState(null);
      showFlash('Selection cleared.');
    } else {
      showFlash(response?.error || 'Unable to clear selection', 'error');
    }
  } catch (error) {
    showFlash(error.message || 'Unable to clear selection', 'error');
  }
}

function handleSubmitClick() {
  if (!currentOrder) {
    showFlash('Select an order on Etsy before submitting.', 'error');
    return;
  }
  showFlash('Sheet submission coming soon. Data is safely stored.', 'info');
}

function registerEvents() {
  refs.clearBtn.addEventListener('click', clearSelection);
  refs.submitBtn.addEventListener('click', handleSubmitClick);
  if (refs.refreshBtn) {
    refs.refreshBtn.addEventListener('click', () => loadOrder());
  }
}

registerEvents();
loadOrder({ silent: true });
