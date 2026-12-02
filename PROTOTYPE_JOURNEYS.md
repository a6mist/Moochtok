# Prototype routes and user flow

## Current limitation

This is a browser-local prototype, not a production-authenticated website. The root route opens Live. There is no login, password recovery, server session, verified admin role, or secure route guard. Sign-up creates a local profile only; business registration adds a merchant to that profile. Do not enter real personal or business data.

Authentication integration is intentionally deferred. The client-side merchant check is for prototype navigation only and is not an authorization boundary.

## Route map

The app uses hash routes and `history.state`; screen names and relevant identifiers are stored in the URL so refresh, direct links, and browser back/forward restore the prototype screen.

| Area | Route | Existing screen |
| --- | --- | --- |
| Buyer | `#app/buyer?screen=Live` | Live-selling homepage |
| Buyer | `#app/buyer?screen=Discovery` | Active livestream discovery |
| Buyer | `#app/buyer?screen=Upcoming` | Scheduled livestreams |
| Buyer | `#app/buyer?screen=Profile` | Buyer profile and account actions |
| Buyer | `#app/buyer?screen=Merchant&merchant={id}` | Merchant profile |
| Shop | `#app/market?screen=Shop` | Clothing catalog |
| Shop | `#app/market?screen=Categories` | Clothing categories |
| Shop | `#app/market?screen=Merchants` | Merchant directory |
| Shop | `#app/market?screen=Storefront&merchant={id}` | Merchant storefront |
| Shop | `#app/market?screen=Orders` | Buyer orders |
| Shop | `#app/market?screen=Product&product={id}` | Product and purchase options |
| Livestream | `#app/live?merchant={id}&role=Buyer` | Buyer livestream room |
| Merchant | `#app/merchant?screen=Overview` | Own merchant dashboard, when a local business profile exists |
| Merchant preview | `#app/merchant?screen=Overview&merchant=1&demo=true` | Separate business workspace preview using sample data |
| Wallet | `#app/wallet?screen=Overview&role=Buyer` | Buyer wallet |

Existing product, cart, checkout, tracking, merchant dashboard, livestream, and wallet screens remain available through their existing components and links. Unknown app, legacy buyer, and unavailable merchant routes return to Live; an unknown Shop screen falls back to the clothing catalog. Legacy buyer `Home`, `Following`, and `Videos` routes resolve to Live; `?workspace=admin` does not open the admin workspace.

The admin screens remain in the codebase but have no public route while authentication and verified admin roles are unavailable. When a real auth provider is selected, add guarded `/admin` routes without exposing them to buyers or merchants.

## Navigation

Buyer-facing screens share **Live**, **Upcoming**, **Shop**, **My Orders**, and **Profile** navigation, with a persistent **User / Business** workspace switcher. The Business choice opens the account-bound Merchant Center when registered, or a clearly marked sample-data preview otherwise. Profile contains user details, collections, and business setup. This separates the interfaces, not the credentials: a registered business remains attached to the browser-local user profile. The livestream room returns buyers to Live and merchants to their own dashboard. Merchant dashboard sections stay within the merchant shell. Product categories and merchant browsing are Shop subroutes.

Prototype data and registration remain in browser storage. Livestream video, payment, checkout, identity verification, and admin actions are simulations rather than connected services.
