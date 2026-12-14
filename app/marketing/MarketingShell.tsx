import type { ReactNode } from "react";
import { Form } from "react-router";
import "./marketing.css";

const GA_MEASUREMENT_ID = "G-3XM54P0DJD";

export function MarketingShell({
  path,
  showForm,
  lastShop,
  appStoreUrl,
  children,
  homeLayout = false,
}: {
  path: "/" | "/shopify-seo" | "/shopify-paypal-tracking";
  showForm: boolean;
  lastShop: string;
  appStoreUrl: string;
  children: ReactNode;
  /** Homepage uses draft-style hero; hide duplicate install block. */
  homeLayout?: boolean;
}) {
  return (
    <div className="mkt">
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`,
        }}
      />
      <nav className="mkt-nav">
        <a className="mkt-brand" href="/">
          <span className="mkt-brand-mark mkt-brand-mark-seoi" aria-hidden="true">
            S
          </span>
          {homeLayout ? "SEOi" : "jayendra.online"}
        </a>
        <div className="mkt-links">
          <a
            className={path === "/shopify-seo" ? "active" : ""}
            href="/shopify-seo"
          >
            AI SEO
          </a>
          <a href="/shopify-seo#install">AI Images</a>
          <a
            className={path === "/shopify-paypal-tracking" ? "active" : ""}
            href="/shopify-paypal-tracking"
          >
            PayPal Sync
          </a>
          <a href="https://support.seoi.in/support">Contact</a>
          <a className="mkt-pill" href={appStoreUrl} target="_blank" rel="noreferrer">
            Shopify App
          </a>
        </div>
      </nav>

      <main className="mkt-wrap">{children}</main>

      {!homeLayout ? (
        <section className="mkt-wrap" id="install">
          <div className="mkt-panel mkt-panel-install">
            <p className="mkt-note">
              {path === "/shopify-paypal-tracking"
                ? "Start PaySync free"
                : "New to SEOi"}
            </p>
            <h2>
              {path === "/shopify-paypal-tracking"
                ? "Install once — open PaySync in Admin"
                : "Install SEOi – start free"}
            </h2>
            <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
              {path === "/shopify-paypal-tracking"
                ? "Sync Shopify fulfillment tracking to PayPal with PaySync. Free plan available — no coding required."
                : "AI product SEO, AI images, and PayPal tracking sync in one Shopify app. Free plan available — no coding required."}
            </p>
            <p className="mkt-hint" style={{ marginBottom: "0.85rem" }}>
              Find it in the App Store by searching{" "}
              <code>jayendra.online</code>, or open{" "}
              <a href={appStoreUrl} target="_blank" rel="noreferrer">
                the listing
              </a>{" "}
              → Install → Free plan.
            </p>
            <div className="mkt-actions">
              <a className="mkt-btn mkt-btn-shopify" href={appStoreUrl}>
                {path === "/shopify-paypal-tracking"
                  ? "Install free — sync tracking to PayPal"
                  : "Install on Shopify → Free plan"}
              </a>
            </div>
          </div>
        </section>
      ) : null}

      {showForm ? (
        <section className="mkt-wrap" id="open-app">
          <div className="mkt-panel mkt-panel-login">
            <p className="mkt-note">Existing customers</p>
            <h2>Open app / existing customer login</h2>
            <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
              Already installed SEOi? Enter your{" "}
              <code>.myshopify.com</code> shop domain to open the app in Admin.
            </p>
            <Form className="mkt-form" method="post" action="/auth/login">
              <label>
                <span>Shop domain</span>
                <input
                  type="text"
                  name="shop"
                  placeholder="your-store.myshopify.com"
                  defaultValue={lastShop}
                  autoComplete="on"
                />
              </label>
              <p className="mkt-hint">Example: store.myshopify.com</p>
              <button type="submit">Open app</button>
            </Form>
          </div>
        </section>
      ) : null}

      <footer className="mkt-footer">
        <span>© jayendra.online · AI SEO &amp; PaySync</span>
        <a href="https://jayendra.online/" target="_blank" rel="noreferrer">
          Developer
        </a>
        <a href="https://support.seoi.in/privacy-policy">Privacy</a>
        <a href="https://support.seoi.in/support">Support</a>
        <a href="https://support.seoi.in/faq">FAQ</a>
        <a href="#open-app">Open app</a>
      </footer>
    </div>
  );
}
