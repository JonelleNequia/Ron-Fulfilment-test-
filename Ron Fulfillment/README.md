# Ron Fulfillment Chrome Extension

A Manifest V3 Chrome extension that helps suppliers capture the critical Etsy order details Ron Fulfillment needs: customer name, listing image, and full shipping address. The extension injects a "Select this order" button onto each Etsy order card, stores the captured data locally, and exposes the information in the popup for a quick review and eventual submission to the Ron Fulfillment Google Sheet.

## Features
- **Inline order capture:** Adds a "Select this order" button to Etsy order cards (Orders & Shipping views).
- **Smart helper badge:** A floating Ron Fulfillment badge confirms the extension is active and auto-rescans dynamic pages so buttons keep appearing.
- **Automatic parsing:** Grabs the buyer name, listing image, listing title, order ID, and shipping address when the button is pressed.
- **Review panel:** The browser action popup mirrors the captured information, highlights missing data, and keeps a timestamp plus the source URL.
- **State awareness:** The chosen order card is outlined on the Etsy page so it is easy to see which order is staged.
- **Actions:** Includes "Submit to Ron Fulfillment" (currently a placeholder awaiting the Google Sheet hook-up) and "Clear selection" to reset the workflow.
- **Variation capture:** The popup now displays the selected product variation so you can pass specs/options to the supplier.
- **Checkbox-aware:** Selecting an Etsy order via its built-in checkbox automatically surfaces that order inside the extension, keeping the workflow aligned with Etsy’s bulk tools.

## Project Structure
```
Ron Fulfillment/
├── manifest.json
├── README.md
├── icons/
│   └── icon-*.png
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
└── scripts/
    ├── background.js
    └── contentScript.js
```

## Getting Started
1. Open `chrome://extensions` in Chrome (or any Chromium-based browser).
2. Enable **Developer mode** (top-right toggle).
3. Choose **Load unpacked** and select the `Ron Fulfillment` directory.
4. Navigate to `https://www.etsy.com/your/orders/sold` (or any Orders & Shipping page that matches the manifest host permissions).
5. When the extension icon is pinned, click it to open the popup and verify the state after selecting an order.

## Usage Flow
1. Open the Etsy Orders & Shipping dashboard (the floating Ron badge confirms the content script is running).
2. Either tick Etsy’s native order checkbox **or** click the injected **Select this order** button. Both paths capture the same card.
3. The card is outlined on the page and the popup fills with the captured data (customer, address, variation, listing image); use the **Refresh** button inside the popup if you want to re-sync without closing it.
4. Review the data, including readiness checks for customer, address, listing image, and variation.
5. Click **Clear selection** to reset, or keep the selection for later submission.
6. The **Submit to Ron Fulfillment** button currently surfaces a reminder message because the final Google Sheet integration is pending.

## Customizing the Scraper
Etsy occasionally tweaks DOM class names. If the extension ever fails to capture specific fields:
- Open `scripts/contentScript.js`.
- Update the selector arrays (`CUSTOMER_NAME_SELECTORS`, `ADDRESS_SELECTORS`, etc.) with additional CSS selectors that reflect the new DOM.
- Reload the extension via `chrome://extensions`.

Each selector array is traversed in order, so place the most reliable selectors near the top.

## Packaging for Deployment
When you are ready to ship this version:
1. Ensure the folder only contains the files listed above (plus any approved assets).
2. Bump the `version` in `manifest.json` if needed.
3. From `chrome://extensions`, click **Pack extension…** and select this folder. Chrome will produce the `.crx` and `.pem` files for distribution.

## Manual Testing Checklist
- [ ] Load the extension and ensure the popup shows the waiting state by default.
- [ ] On the Etsy Orders page, confirm that every order card contains a **Select this order** button.
- [ ] Select an order using Etsy’s native checkbox and verify the popup updates automatically.
- [ ] Click the button and verify the toast plus the highlight outline.
- [ ] Open the popup and confirm the captured values (customer name, image, address, timestamp, URL).
- [ ] Use **Clear selection** and confirm both the popup and the page outline reset.
- [ ] Attempt to submit to see the "coming soon" notice.

## Compliance & Publishing
- The extension only asks for the `storage` permission and scoped access to `https://www.etsy.com/your/orders*` URLs (`manifest.json`).
- All captured data stays inside the seller's browser (`chrome.storage.local`) and is never transmitted anywhere else.
- There is no automated action on Etsy; sellers must manually click **Select this order** to capture an order.
- Review `COMPLIANCE.md` for the full privacy rationale, recommended Chrome Web Store publishing checklist, and tips on how to stay inside Etsy’s seller policies.

## Next Steps
- Wire the **Submit to Ron Fulfillment** button to a Google Apps Script endpoint that appends rows to the supplier-facing Sheet.
- Add error reporting (e.g., Sentry) for selector failures.
- Persist a capture history list so suppliers can queue multiple orders before sending them.
