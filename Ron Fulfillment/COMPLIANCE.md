# Ron Fulfillment Extension – Compliance & Safety Notes

This document describes how the Ron Fulfillment Chrome extension stays within Etsy and Chrome Web Store policies, and outlines the responsibilities of the operator when publishing the extension.

## Data Collection & Storage
- The extension only reads information that already appears on `https://www.etsy.com/your/orders*` pages while a seller is signed in.
- Captured data (customer name, shipping address, listing title/image, order ID, source URL, timestamp) is stored **only** inside Chrome's `chrome.storage.local` sandbox on the user's machine.
- No network requests, webhooks, or API calls are made. The extension never transmits Etsy data to third parties.
- Removing the extension or clearing browser data deletes every stored record.

## Permissions
- `manifest.json` requests the minimum set of permissions: `storage` and explicit host matches for Etsy order pages. There is no blanket `<all_urls>` access, scripting permission, or background network access.
- The content script only runs on Etsy's Order pages that start with `https://www.etsy.com/your/orders` (including `/sold` and `/purchases`).

## User Interaction
- The extension does not automate Etsy actions. It simply injects a "Select this order" button that the user must click manually.
- It does not mark orders shipped, send messages, change inventory, or submit forms on the seller’s behalf.
- All UI elements (helper badge, popup) are informational and require the user to initiate any action.

## Recommended Publishing Steps
1. **Privacy Policy** – When you submit the extension to the Chrome Web Store, include a privacy policy stating that data never leaves the user's browser and is only used for manual order fulfillment.
2. **Etsy Confirmation (Optional but Encouraged)** – Contact Etsy Seller Support with a short description of the tool to document that a read-only helper is acceptable.
3. **Versioning** – Bump the `version` field in `manifest.json` whenever you publish an update.
4. **No Automation** – Do not introduce auto-clicking, task scheduling, or background scraping without re-evaluating Etsy’s Terms of Use.

## Seller Responsibilities
- Ensure employees using the extension follow Etsy’s Seller Policy.
- Do not combine the extension with bot frameworks or other automation utilities.
- Disable or uninstall the extension if Etsy changes its policy regarding browser automation or scraping.

By keeping the extension read-only, transparent about data usage, and limited to Etsy order pages, you dramatically lower the risk of violating Etsy policies or the Chrome Web Store program policies.
