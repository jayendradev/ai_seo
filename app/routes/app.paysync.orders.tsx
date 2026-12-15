import { useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher, useLoaderData, useLocation } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { withEmbeddedSearch, withOrdersFilter } from "../embedded-nav";
import { EmbeddedNavLink } from "../embedded-nav-link";
import { orderSyncRepository } from "../repositories";
import {
  formatDateTime,
  formatPaymentStatus,
  formatProvider,
  formatSyncStatus,
} from "../lib/display";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = await import("../repositories").then((r) =>
    r.shopRepository.upsertByDomain(session.shop),
  );
  const url = new URL(request.url);
  const syncStatus = url.searchParams.get("syncStatus") ?? undefined;
  const provider = url.searchParams.get("provider") ?? undefined;
  const failuresOnly = url.searchParams.get("failuresOnly") === "true";
  const needsMappingOnly = url.searchParams.get("needsMappingOnly") === "true";

  const result = await orderSyncRepository.list(shop.id, {
    syncStatus: syncStatus as never,
    provider: provider as never,
    failuresOnly,
    needsMappingOnly,
    take: 50,
  });

  let accessBlocker: string | null = null;
  if (result.total === 0) {
    const { getOrdersAccessBlocker } = await import("../services/orders-access");
    accessBlocker = await getOrdersAccessBlocker(admin);
  }

  return {
    orders: result.items,
    total: result.total,
    accessBlocker,
    activeFilter: {
      provider: provider ?? null,
      failuresOnly,
      needsMappingOnly,
    },
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  await authenticate.admin(request);
  const form = await request.formData();
  const intent = form.get("intent");
  const orderId = form.get("orderId") as string;

  if (intent === "retry") {
    const res = await fetch(
      new URL(`/api/orders/${orderId}/retry`, request.url).toString(),
      { method: "POST", headers: { cookie: request.headers.get("cookie") ?? "" } },
    );
    return res.json();
  }

  if (intent === "map-paypal") {
    const paypalOrderId = form.get("paypalOrderId") as string;
    const res = await fetch(
      new URL(`/api/orders/${orderId}/map-paypal`, request.url).toString(),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: request.headers.get("cookie") ?? "",
        },
        body: JSON.stringify({ paypalOrderId }),
      },
    );
    return res.json();
  }

  return { error: "Unknown intent" };
};

function filterClass(
  active: boolean,
): string {
  return active
    ? "seoi-orders-filter seoi-orders-filter--active"
    : "seoi-orders-filter";
}

export default function OrdersPage() {
  const { search } = useLocation();
  const { orders, total, accessBlocker, activeFilter } =
    useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [mappingOrderId, setMappingOrderId] = useState<string | null>(null);
  const [paypalOrderId, setPaypalOrderId] = useState("");

  const isAll =
    !activeFilter.provider &&
    !activeFilter.failuresOnly &&
    !activeFilter.needsMappingOnly;

  const submitMap = (orderId: string) => {
    fetcher.submit(
      { intent: "map-paypal", orderId, paypalOrderId },
      { method: "POST" },
    );
    setMappingOrderId(null);
    shopify.toast.show("PayPal order mapping saved");
  };

  return (
    <s-page heading="Orders">
      <div className="seoi-orders-page">
        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Filters</div>
          <h2 className="seoi-orders-card__title">Filter orders</h2>
          <p className="seoi-orders-card__copy">
            Narrow by payment provider, mapping needs, or sync failures.
          </p>
          <div className="seoi-orders-filters">
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search)}
              variant="secondary"
              className={filterClass(isAll)}
            >
              All
            </EmbeddedNavLink>
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search, { provider: "paypal" })}
              variant="secondary"
              className={filterClass(activeFilter.provider === "paypal")}
            >
              PayPal
            </EmbeddedNavLink>
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search, { provider: "cod" })}
              variant="secondary"
              className={filterClass(activeFilter.provider === "cod")}
            >
              COD / Cash
            </EmbeddedNavLink>
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search, { provider: "razorpay" })}
              variant="secondary"
              className={filterClass(activeFilter.provider === "razorpay")}
            >
              Razorpay
            </EmbeddedNavLink>
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search, {
                needsMappingOnly: "true",
              })}
              variant="secondary"
              className={filterClass(activeFilter.needsMappingOnly)}
            >
              Needs mapping
            </EmbeddedNavLink>
            <EmbeddedNavLink
              hrefPathname={withOrdersFilter(search, { failuresOnly: "true" })}
              variant="secondary"
              className={filterClass(activeFilter.failuresOnly)}
            >
              Failures only
            </EmbeddedNavLink>
          </div>
        </section>

        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Orders</div>
          <h2 className="seoi-orders-card__title">
            Order list ({total} {total === 1 ? "order" : "orders"})
          </h2>
          <p className="seoi-orders-card__copy">
            Track payment provider tags, fulfillment tracking, and PayPal sync
            status. PaySync does not process payments.
          </p>

          {accessBlocker ? (
            <s-box padding="base">
              <s-banner tone="critical">{accessBlocker}</s-banner>
            </s-box>
          ) : null}
          {total === 0 && !accessBlocker ? (
            <div className="seoi-orders-empty">
              No orders in this list yet. Open{" "}
              <EmbeddedNavLink hrefPathname="/app/paysync" variant="secondary">
                Overview
              </EmbeddedNavLink>{" "}
              and run <strong>Process old orders →</strong> (Redis +{" "}
              <code>npm run worker</code> must be running).
            </div>
          ) : null}
          {total === 0 && accessBlocker ? (
            <div className="seoi-orders-empty">
              Order list stays empty until Shopify approves Protected Customer
              Data for this app. Worker/Redis cannot fix that.
            </div>
          ) : null}

          {total > 0 ? (
            <div className="seoi-orders-table-wrap">
              <s-table>
                <s-table-header-row>
                  <s-table-header>Order</s-table-header>
                  <s-table-header>Item name</s-table-header>
                  <s-table-header>Customer</s-table-header>
                  <s-table-header>Order date</s-table-header>
                  <s-table-header>Provider</s-table-header>
                  <s-table-header>PayPal / Razorpay ID</s-table-header>
                  <s-table-header>Payment</s-table-header>
                  <s-table-header>Fulfillment</s-table-header>
                  <s-table-header>Tracking</s-table-header>
                  <s-table-header>Sync</s-table-header>
                  <s-table-header>Sync date</s-table-header>
                  <s-table-header>Actions</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {orders.map((order) => (
                    <s-table-row key={order.id}>
                      <s-table-cell>{order.shopifyOrderName}</s-table-cell>
                      <s-table-cell>
                        {order.itemsSummary ? order.itemsSummary : "—"}
                      </s-table-cell>
                      <s-table-cell>
                        {order.customerName ? order.customerName : "—"}
                      </s-table-cell>
                      <s-table-cell>
                        {formatDateTime(
                          order.shopifyCreatedAt ?? order.createdAt,
                        )}
                      </s-table-cell>
                      <s-table-cell>
                        {formatProvider(order.paymentProvider)}
                      </s-table-cell>
                      <s-table-cell>
                        {order.providerOrderId ? order.providerOrderId : "—"}
                      </s-table-cell>
                      <s-table-cell>
                        {formatPaymentStatus(order.paymentStatus)}
                      </s-table-cell>
                      <s-table-cell>{order.fulfillmentStatus}</s-table-cell>
                      <s-table-cell>{order.trackingStatus}</s-table-cell>
                      <s-table-cell>
                        {formatSyncStatus(order.syncStatus)}
                      </s-table-cell>
                      <s-table-cell>
                        {formatDateTime(order.lastSyncedAt ?? order.updatedAt)}
                      </s-table-cell>
                      <s-table-cell>
                        <s-stack direction="inline" gap="base">
                          {order.syncStatus === "needs_mapping" && (
                            <s-button
                              variant="tertiary"
                              onClick={() => setMappingOrderId(order.id)}
                            >
                              Map PayPal order
                            </s-button>
                          )}
                          {["failed", "failed_permanent", "retrying"].includes(
                            order.syncStatus,
                          ) && (
                            <fetcher.Form method="POST">
                              <input
                                type="hidden"
                                name="intent"
                                value="retry"
                              />
                              <input
                                type="hidden"
                                name="orderId"
                                value={order.id}
                              />
                              <s-button type="submit" variant="tertiary">
                                Retry sync
                              </s-button>
                            </fetcher.Form>
                          )}
                        </s-stack>
                      </s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            </div>
          ) : null}
        </section>

        {mappingOrderId && (
          <section className="seoi-orders-card">
            <div className="seoi-hub-card__badge">Mapping</div>
            <h2 className="seoi-orders-card__title">Map PayPal order</h2>
            <p className="seoi-orders-card__copy">
              Paste the PayPal Order ID from your PayPal dashboard before we can
              send tracking for this shipment.
            </p>
            <s-text-field
              label="PayPal Order ID"
              value={paypalOrderId}
              onChange={(e: Event) =>
                setPaypalOrderId((e.target as HTMLInputElement).value)
              }
            />
            <s-stack direction="inline" gap="base">
              <s-button onClick={() => submitMap(mappingOrderId)}>
                Save mapping →
              </s-button>
              <s-button
                variant="tertiary"
                onClick={() => setMappingOrderId(null)}
              >
                Cancel
              </s-button>
            </s-stack>
          </section>
        )}
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
