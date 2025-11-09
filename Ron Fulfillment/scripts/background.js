const SELECTED_ORDER_KEY = 'ronSelectedOrder';

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ [SELECTED_ORDER_KEY]: null }).catch(() => {
    // Ignore - storage may not be ready yet.
  });
});

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (!request || !request.type) {
    return;
  }

  switch (request.type) {
    case 'RON_SET_SELECTED_ORDER': {
      chrome.storage.local
        .set({ [SELECTED_ORDER_KEY]: request.payload ?? null })
        .then(() => sendResponse({ ok: true }))
        .catch((error) => sendResponse({ ok: false, error: error?.message }));
      return true;
    }
    case 'RON_CLEAR_SELECTION': {
      chrome.storage.local
        .set({ [SELECTED_ORDER_KEY]: null })
        .then(() => sendResponse({ ok: true }))
        .catch((error) => sendResponse({ ok: false, error: error?.message }));
      return true;
    }
    case 'RON_GET_SELECTION': {
      chrome.storage.local
        .get([SELECTED_ORDER_KEY])
        .then((result) => sendResponse({ ok: true, data: result[SELECTED_ORDER_KEY] ?? null }))
        .catch((error) => sendResponse({ ok: false, error: error?.message }));
      return true;
    }
    default:
      break;
  }
});
