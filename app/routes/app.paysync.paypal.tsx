import { useState, useEffect } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher, useLoaderData, useRouteError } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { encrypt } from "../lib/encryption";
import { formatPayPalMode } from "../lib/display";
import {
  paypalConnectionRepository,
  razorpayConnectionRepository,
  shopRepository,
} from "../repositories";
import { PayPalClient } from "../clients/paypal/client";
import { RazorpayClient } from "../clients/razorpay/client";
import type { PayPalMode } from "@prisma/client";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = await shopRepository.upsertByDomain(session.shop);
  const [paypalAccounts, razorpayAccounts] = await Promise.all([
    paypalConnectionRepository.listByShopId(shop.id),
    razorpayConnectionRepository.listByShopId(shop.id),
  ]);

  return {
    paypalAccounts: paypalAccounts.map((a) => ({
      id: a.id,
      label: a.label,
      mode: a.mode,
      isDefault: a.isDefault,
      connectedAt: a.connectedAt.toISOString(),
      lastValidatedAt: a.lastValidatedAt?.toISOString() ?? null,
      lastValidationError: a.lastValidationError,
    })),
    razorpayAccounts: razorpayAccounts.map((a) => ({
      id: a.id,
      label: a.label,
      isDefault: a.isDefault,
      connectedAt: a.connectedAt.toISOString(),
      lastValidatedAt: a.lastValidatedAt?.toISOString() ?? null,
      lastValidationError: a.lastValidationError,
    })),
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = await shopRepository.upsertByDomain(session.shop);
  const form = await request.formData();
  const intent = form.get("intent");

  if (intent === "paypal-add") {
    const mode = form.get("mode") as PayPalMode;
    const label = ((form.get("label") as string) || "").trim() || "PayPal";
    const clientId = (form.get("clientId") as string)?.trim();
    const clientSecret = (form.get("clientSecret") as string)?.trim();
    const makeDefault = form.get("makeDefault") === "on";

    if (!clientId || !clientSecret) {
      return {
        success: false,
        message: "Client ID and Client Secret are required",
      };
    }

    const connection = await paypalConnectionRepository.create(shop.id, {
      mode,
      label,
      encryptedClientId: encrypt(clientId),
      encryptedClientSecret: encrypt(clientSecret),
      makeDefault,
    });

    const client = PayPalClient.fromEncrypted(
      shop.id,
      connection.mode,
      connection.encryptedClientId,
      connection.encryptedClientSecret,
    );

    try {
      await client.testConnection();
      await paypalConnectionRepository.updateValidationById(connection.id, true);
      return { success: true, message: `PayPal account “${label}” connected` };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Auth failed";
      await paypalConnectionRepository.updateValidationById(
        connection.id,
        false,
        message,
      );
      return { success: false, message };
    }
  }

  if (intent === "paypal-set-default") {
    const id = form.get("accountId") as string;
    await paypalConnectionRepository.setDefault(shop.id, id);
    return { success: true, message: "Default PayPal account updated" };
  }

  if (intent === "paypal-delete") {
    const id = form.get("accountId") as string;
    await paypalConnectionRepository.deleteById(shop.id, id);
    return { success: true, message: "PayPal account removed" };
  }

  if (intent === "paypal-rename") {
    const id = form.get("accountId") as string;
    const label = ((form.get("label") as string) || "").trim();
    if (!label) {
      return { success: false, message: "Account name is required" };
    }
    const updated = await paypalConnectionRepository.updateLabel(
      shop.id,
      id,
      label,
    );
    if (!updated) {
      return { success: false, message: "Account not found" };
    }
    return { success: true, message: `Account name saved as “${label}”` };
  }

  if (intent === "paypal-test") {
    const id = form.get("accountId") as string;
    const connection = await paypalConnectionRepository.findById(id);
    if (!connection || connection.shopId !== shop.id) {
      return { success: false, message: "Account not found" };
    }
    const client = PayPalClient.fromEncrypted(
      shop.id,
      connection.mode,
      connection.encryptedClientId,
      connection.encryptedClientSecret,
    );
    try {
      await client.testConnection();
      await paypalConnectionRepository.updateValidationById(id, true);
      return { success: true, message: "PayPal connection test passed" };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Connection test failed";
      await paypalConnectionRepository.updateValidationById(id, false, message);
      return { success: false, message };
    }
  }

  if (intent === "razorpay-add") {
    const label = ((form.get("label") as string) || "").trim() || "Razorpay";
    const keyId = (form.get("keyId") as string)?.trim();
    const keySecret = (form.get("keySecret") as string)?.trim();
    const makeDefault = form.get("makeDefault") === "on";

    if (!keyId || !keySecret) {
      return { success: false, message: "Key ID and Key Secret are required" };
    }

    const connection = await razorpayConnectionRepository.create(shop.id, {
      label,
      encryptedKeyId: encrypt(keyId),
      encryptedKeySecret: encrypt(keySecret),
      makeDefault,
    });

    try {
      await RazorpayClient.fromEncrypted(
        connection.encryptedKeyId,
        connection.encryptedKeySecret,
      ).testConnection();
      await razorpayConnectionRepository.updateValidationById(
        connection.id,
        true,
      );
      return { success: true, message: `Razorpay account “${label}” connected` };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Auth failed";
      await razorpayConnectionRepository.updateValidationById(
        connection.id,
        false,
        message,
      );
      return { success: false, message };
    }
  }

  if (intent === "razorpay-set-default") {
    const id = form.get("accountId") as string;
    await razorpayConnectionRepository.setDefault(shop.id, id);
    return { success: true, message: "Default Razorpay account updated" };
  }

  if (intent === "razorpay-delete") {
    const id = form.get("accountId") as string;
    await razorpayConnectionRepository.deleteById(shop.id, id);
    return { success: true, message: "Razorpay account removed" };
  }

  if (intent === "razorpay-test") {
    const id = form.get("accountId") as string;
    const list = await razorpayConnectionRepository.listByShopId(shop.id);
    const connection = list.find((a) => a.id === id);
    if (!connection) return { success: false, message: "Account not found" };
    try {
      await RazorpayClient.fromEncrypted(
        connection.encryptedKeyId,
        connection.encryptedKeySecret,
      ).testConnection();
      await razorpayConnectionRepository.updateValidationById(id, true);
      return { success: true, message: "Razorpay connection test passed" };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Connection test failed";
      await razorpayConnectionRepository.updateValidationById(id, false, message);
      return { success: false, message };
    }
  }

  return { success: false, message: "Unknown intent" };
};

const WHY_PAYPAL = [
  "Automatically sync tracking to PayPal",
  "Keep your customers updated",
  "Reduce support requests",
  "Works in Test (Sandbox) and Live mode",
] as const;

export default function PaymentAccountsPage() {
  const data = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [mode, setMode] = useState<PayPalMode>("SANDBOX");
  const isLoading = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.message && fetcher.state === "idle") {
      shopify.toast.show(fetcher.data.message);
    }
  }, [fetcher.data, fetcher.state, shopify]);

  return (
    <s-page heading="Payment accounts">
      <div className="seoi-accounts-page">
        <section className="seoi-orders-card">
          <div className="seoi-accounts-paypal-grid">
            <div>
              <div className="seoi-hub-card__badge">PayPal</div>
              <h2 className="seoi-orders-card__title">Add PayPal account</h2>
              <p className="seoi-orders-card__copy">
                PayPal Developer → Apps &amp; Credentials → copy Client ID and
                Secret. For real customers choose <strong>Live</strong> and use
                Live API keys.
              </p>

              <fetcher.Form method="POST" className="seoi-accounts-form">
                <input type="hidden" name="intent" value="paypal-add" />
                <label className="seoi-accounts-label" htmlFor="paypal-label">
                  Account name <span className="seoi-accounts-req">*</span>
                  <input
                    id="paypal-label"
                    className="seoi-accounts-input"
                    name="label"
                    type="text"
                    placeholder="e.g. My Store PayPal"
                    required
                  />
                </label>
                <label className="seoi-accounts-label" htmlFor="paypal-mode">
                  Mode <span className="seoi-accounts-req">*</span>
                  <select
                    id="paypal-mode"
                    className="seoi-accounts-input"
                    name="mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as PayPalMode)}
                  >
                    <option value="SANDBOX">Test (Sandbox)</option>
                    <option value="LIVE">Live (real payments)</option>
                  </select>
                </label>
                <label
                  className="seoi-accounts-label"
                  htmlFor="paypal-client-id"
                >
                  Client ID <span className="seoi-accounts-req">*</span>
                  <input
                    id="paypal-client-id"
                    className="seoi-accounts-input"
                    name="clientId"
                    type="text"
                    autoComplete="off"
                    placeholder="Paste Client ID from PayPal"
                    required
                  />
                </label>
                <label
                  className="seoi-accounts-label"
                  htmlFor="paypal-client-secret"
                >
                  Client Secret <span className="seoi-accounts-req">*</span>
                  <input
                    id="paypal-client-secret"
                    className="seoi-accounts-input"
                    name="clientSecret"
                    type="password"
                    autoComplete="off"
                    placeholder="Paste Secret from PayPal"
                    required
                  />
                </label>
                <label className="seoi-accounts-check" htmlFor="paypal-default">
                  <input
                    id="paypal-default"
                    name="makeDefault"
                    type="checkbox"
                    defaultChecked
                  />
                  Use as default for tracking sync
                </label>
                <s-button
                  type="submit"
                  variant="primary"
                  {...(isLoading ? { loading: true } : {})}
                >
                  + Add PayPal account
                </s-button>
              </fetcher.Form>
            </div>

            <aside className="seoi-accounts-why">
              <div className="seoi-accounts-why__visual" aria-hidden>
                <div className="seoi-accounts-why__screen">PayPal</div>
                <div className="seoi-accounts-why__shield">✓</div>
              </div>
              <h3 className="seoi-accounts-why__title">Why connect PayPal?</h3>
              <ul className="seoi-accounts-why__list">
                {WHY_PAYPAL.map((item) => (
                  <li key={item}>
                    <span className="seoi-accounts-why__check" aria-hidden>
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Connected</div>
          <h2 className="seoi-orders-card__title">PayPal accounts</h2>
          <p className="seoi-orders-card__copy">
            Connected apps used for tracking sync. Set a default and rename so
            the dashboard shows your shop name.
          </p>

          {data.paypalAccounts.length === 0 ? (
            <div className="seoi-accounts-info">
              No PayPal account connected yet.
            </div>
          ) : (
            <div className="seoi-accounts-list">
              {data.paypalAccounts.map((account) => (
                <div key={account.id} className="seoi-accounts-item">
                  <div className="seoi-accounts-item__head">
                    <strong>{account.label}</strong>
                    <span className="seoi-accounts-item__meta">
                      {account.isDefault ? "Default · " : ""}
                      {formatPayPalMode(account.mode)} · Connected{" "}
                      {new Date(account.connectedAt).toLocaleString()}
                    </span>
                  </div>
                  {account.lastValidationError ? (
                    <s-banner tone="warning">
                      <s-paragraph>{account.lastValidationError}</s-paragraph>
                    </s-banner>
                  ) : null}
                  <fetcher.Form method="POST" className="seoi-accounts-rename">
                    <input type="hidden" name="intent" value="paypal-rename" />
                    <input type="hidden" name="accountId" value={account.id} />
                    <label
                      className="seoi-accounts-label"
                      htmlFor={`paypal-rename-${account.id}`}
                    >
                      Account name
                      <input
                        id={`paypal-rename-${account.id}`}
                        className="seoi-accounts-input"
                        name="label"
                        type="text"
                        defaultValue={account.label}
                        placeholder="e.g. My Store PayPal"
                      />
                    </label>
                    <s-button
                      type="submit"
                      variant="secondary"
                      {...(isLoading ? { loading: true } : {})}
                    >
                      Save name
                    </s-button>
                  </fetcher.Form>
                  <div className="seoi-accounts-actions">
                    {!account.isDefault ? (
                      <fetcher.Form method="POST">
                        <input
                          type="hidden"
                          name="intent"
                          value="paypal-set-default"
                        />
                        <input
                          type="hidden"
                          name="accountId"
                          value={account.id}
                        />
                        <s-button
                          type="submit"
                          variant="secondary"
                          {...(isLoading ? { loading: true } : {})}
                        >
                          Set default
                        </s-button>
                      </fetcher.Form>
                    ) : null}
                    <fetcher.Form method="POST">
                      <input type="hidden" name="intent" value="paypal-test" />
                      <input type="hidden" name="accountId" value={account.id} />
                      <s-button
                        type="submit"
                        variant="tertiary"
                        {...(isLoading ? { loading: true } : {})}
                      >
                        Test
                      </s-button>
                    </fetcher.Form>
                    <fetcher.Form method="POST">
                      <input
                        type="hidden"
                        name="intent"
                        value="paypal-delete"
                      />
                      <input type="hidden" name="accountId" value={account.id} />
                      <s-button
                        type="submit"
                        variant="tertiary"
                        tone="critical"
                        {...(isLoading ? { loading: true } : {})}
                      >
                        Remove
                      </s-button>
                    </fetcher.Form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Razorpay</div>
          <h2 className="seoi-orders-card__title">Razorpay accounts</h2>
          <p className="seoi-orders-card__copy">
            Optional: store Razorpay API keys for this shop. Orders paid with
            Razorpay still appear in the Orders list from Shopify; keys are for
            future Razorpay API features.
          </p>

          {data.razorpayAccounts.length === 0 ? (
            <div className="seoi-accounts-info">
              No Razorpay account connected yet.
            </div>
          ) : (
            <div className="seoi-accounts-list">
              {data.razorpayAccounts.map((account) => (
                <div key={account.id} className="seoi-accounts-item">
                  <div className="seoi-accounts-item__head">
                    <strong>{account.label}</strong>
                    <span className="seoi-accounts-item__meta">
                      {account.isDefault ? "Default · " : ""}
                      Connected {new Date(account.connectedAt).toLocaleString()}
                    </span>
                  </div>
                  {account.lastValidationError ? (
                    <s-banner tone="warning">
                      <s-paragraph>{account.lastValidationError}</s-paragraph>
                    </s-banner>
                  ) : null}
                  <div className="seoi-accounts-actions">
                    {!account.isDefault ? (
                      <fetcher.Form method="POST">
                        <input
                          type="hidden"
                          name="intent"
                          value="razorpay-set-default"
                        />
                        <input
                          type="hidden"
                          name="accountId"
                          value={account.id}
                        />
                        <s-button
                          type="submit"
                          variant="secondary"
                          {...(isLoading ? { loading: true } : {})}
                        >
                          Set default
                        </s-button>
                      </fetcher.Form>
                    ) : null}
                    <fetcher.Form method="POST">
                      <input
                        type="hidden"
                        name="intent"
                        value="razorpay-test"
                      />
                      <input type="hidden" name="accountId" value={account.id} />
                      <s-button
                        type="submit"
                        variant="tertiary"
                        {...(isLoading ? { loading: true } : {})}
                      >
                        Test
                      </s-button>
                    </fetcher.Form>
                    <fetcher.Form method="POST">
                      <input
                        type="hidden"
                        name="intent"
                        value="razorpay-delete"
                      />
                      <input type="hidden" name="accountId" value={account.id} />
                      <s-button
                        type="submit"
                        variant="tertiary"
                        tone="critical"
                        {...(isLoading ? { loading: true } : {})}
                      >
                        Remove
                      </s-button>
                    </fetcher.Form>
                  </div>
                </div>
              ))}
            </div>
          )}

          <details className="seoi-accounts-details">
            <summary>Add Razorpay account</summary>
            <p className="seoi-orders-card__copy">
              Razorpay Dashboard → Settings → API Keys → copy Key ID and Key
              Secret.
            </p>
            <fetcher.Form method="POST" className="seoi-accounts-form">
              <input type="hidden" name="intent" value="razorpay-add" />
              <label className="seoi-accounts-label" htmlFor="rzp-label">
                Account name
                <input
                  id="rzp-label"
                  className="seoi-accounts-input"
                  name="label"
                  type="text"
                  placeholder="e.g. Main Razorpay"
                  defaultValue="Razorpay"
                />
              </label>
              <label className="seoi-accounts-label" htmlFor="rzp-key-id">
                Key ID
                <input
                  id="rzp-key-id"
                  className="seoi-accounts-input"
                  name="keyId"
                  type="text"
                  autoComplete="off"
                  placeholder="rzp_live_… or rzp_test_…"
                />
              </label>
              <label className="seoi-accounts-label" htmlFor="rzp-key-secret">
                Key Secret
                <input
                  id="rzp-key-secret"
                  className="seoi-accounts-input"
                  name="keySecret"
                  type="password"
                  autoComplete="off"
                  placeholder="Paste Key Secret"
                />
              </label>
              <label className="seoi-accounts-check" htmlFor="rzp-default">
                <input
                  id="rzp-default"
                  name="makeDefault"
                  type="checkbox"
                  defaultChecked
                />
                Use as default Razorpay account
              </label>
              <s-button
                type="submit"
                variant="primary"
                {...(isLoading ? { loading: true } : {})}
              >
                + Add Razorpay account
              </s-button>
            </fetcher.Form>
          </details>
        </section>
      </div>
    </s-page>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (args) => boundary.headers(args);
