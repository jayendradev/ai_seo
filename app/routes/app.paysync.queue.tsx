import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { shipmentSyncRepository } from "../repositories";
import { formatSyncStatus } from "../lib/display";
import { EmbeddedNavLink } from "../embedded-nav-link";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = await import("../repositories").then((r) =>
    r.shopRepository.upsertByDomain(session.shop),
  );
  const items = await shipmentSyncRepository.listQueue(shop.id);
  return { items };
};

function statusExplanation(status: string, lastError: string | null): string {
  switch (status) {
    case "needs_mapping":
      return (
        lastError ??
        "PayPal order mapping is required before we can send this shipment."
      );
    case "retrying":
      return (
        lastError ??
        "We could not sync the tracking number. PaySync will retry automatically."
      );
    case "failed":
    case "failed_permanent":
      return lastError ?? "Sync failed after multiple attempts.";
    case "synced":
      return "Tracking updated to PayPal.";
    case "queued":
    case "pending":
      return "Waiting in queue to sync to PayPal.";
    case "not_applicable":
      return "Not required — PayPal tracking sync is only for PayPal orders.";
    default:
      return lastError ?? "Pending processing.";
  }
}

function queueStatusLabel(status: string): string {
  if (status === "synced") return "Succeeded";
  if (status === "failed_permanent" || status === "failed") {
    return "Permanently failed";
  }
  return formatSyncStatus(status);
}

function statusTone(
  status: string,
): "success" | "warning" | "critical" | "info" | "neutral" {
  if (status === "synced") return "success";
  if (["failed", "failed_permanent"].includes(status)) return "critical";
  if (status === "needs_mapping") return "warning";
  if (status === "retrying") return "info";
  return "neutral";
}

function MetricCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: string;
  label: string;
  value: number;
  tone: "queued" | "retrying" | "success" | "mapping" | "failed";
}) {
  return (
    <div className={`seoi-queue-metric seoi-queue-metric--${tone}`}>
      <div className="seoi-queue-metric__label">
        <span className="seoi-queue-metric__icon" aria-hidden>
          {icon}
        </span>
        {label}
      </div>
      <strong className="seoi-queue-metric__value">{value}</strong>
    </div>
  );
}

export default function QueuePage() {
  const { items } = useLoaderData<typeof loader>();

  const grouped = {
    queued: items.filter((i) => ["queued", "pending"].includes(i.syncStatus)),
    retrying: items.filter((i) => i.syncStatus === "retrying"),
    succeeded: items.filter((i) => i.syncStatus === "synced"),
    needsMapping: items.filter((i) => i.syncStatus === "needs_mapping"),
    failed: items.filter((i) =>
      ["failed", "failed_permanent"].includes(i.syncStatus),
    ),
  };

  return (
    <s-page heading="Sync queue">
      <div className="seoi-queue-page">
        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Queue</div>
          <h2 className="seoi-orders-card__title">Queue summary</h2>
          <p className="seoi-orders-card__copy">
            Real-time status of PayPal tracking sync jobs.
          </p>
          <div className="seoi-queue-metrics">
            <MetricCard
              icon="⏳"
              label="Queued"
              value={grouped.queued.length}
              tone="queued"
            />
            <MetricCard
              icon="↻"
              label="Retrying"
              value={grouped.retrying.length}
              tone="retrying"
            />
            <MetricCard
              icon="✓"
              label="Succeeded"
              value={grouped.succeeded.length}
              tone="success"
            />
            <MetricCard
              icon="⛓"
              label="Needs mapping"
              value={grouped.needsMapping.length}
              tone="mapping"
            />
            <MetricCard
              icon="!"
              label="Permanently failed"
              value={grouped.failed.length}
              tone="failed"
            />
          </div>
        </section>

        <section className="seoi-orders-card">
          <div className="seoi-hub-card__badge">Shipments</div>
          <h2 className="seoi-orders-card__title">All shipments</h2>
          <p className="seoi-orders-card__copy">
            Shipments in the PayPal sync queue with their current status.
          </p>

          {items.length === 0 ? (
            <div className="seoi-orders-empty">
              No shipments in the sync queue yet. Fulfill a PayPal order with
              tracking, or open{" "}
              <EmbeddedNavLink hrefPathname="/app/paysync" variant="secondary">
                Overview
              </EmbeddedNavLink>{" "}
              and run <strong>Process old orders →</strong>.
            </div>
          ) : (
            <div className="seoi-orders-table-wrap">
              <s-table>
                <s-table-header-row>
                  <s-table-header>Order</s-table-header>
                  <s-table-header>Tracking #</s-table-header>
                  <s-table-header>Carrier</s-table-header>
                  <s-table-header>Status</s-table-header>
                  <s-table-header>Retries</s-table-header>
                  <s-table-header>Explanation</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {items.map((item) => (
                    <s-table-row key={item.id}>
                      <s-table-cell>
                        <span className="seoi-queue-order">
                          {item.orderSync.shopifyOrderName}
                        </span>
                      </s-table-cell>
                      <s-table-cell>
                        {item.trackingNumber ? (
                          <span className="seoi-queue-tracking">
                            {item.trackingNumber}
                          </span>
                        ) : (
                          "—"
                        )}
                      </s-table-cell>
                      <s-table-cell>
                        {item.carrierRaw ?? item.carrier ?? "—"}
                      </s-table-cell>
                      <s-table-cell>
                        <span
                          className={`seoi-queue-pill seoi-queue-pill--${statusTone(item.syncStatus)}`}
                        >
                          {queueStatusLabel(item.syncStatus)}
                        </span>
                      </s-table-cell>
                      <s-table-cell>{item.retryCount}</s-table-cell>
                      <s-table-cell>
                        {statusExplanation(item.syncStatus, item.lastError)}
                      </s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            </div>
          )}
        </section>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
