"use client";

import { useActionState } from "react";
import {
  deleteProductAction,
  toggleArchiveProductAction,
  type DeleteProductState,
} from "@/app/admin/(panel)/products/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

const initialDeleteState: DeleteProductState = {};

export function ProductDangerZone({
  productId,
  status,
  orderItemCount,
}: {
  productId: string;
  status: string;
  orderItemCount: number;
}) {
  const [deleteState, deleteAction] = useActionState(deleteProductAction, initialDeleteState);
  const isArchived = status === "ARCHIVED";

  return (
    <section className="adm-panel" style={{ marginTop: 24 }}>
      <div className="adm-panel-head">
        <h2 className="adm-panel-title">Lifecycle &amp; Danger Zone</h2>
        <span className="adm-panel-meta">
          {orderItemCount} order {orderItemCount === 1 ? "item" : "items"} linked
        </span>
      </div>
      <div className="adm-panel-body adm-stack" style={{ gap: 14 }}>
        {deleteState.error ? (
          <div className="adm-alert adm-alert--err" role="alert">
            <span>{deleteState.error}</span>
          </div>
        ) : null}

        <div className="adm-actions" style={{ justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 500, color: "var(--adm-text-strong)" }}>
              {isArchived ? "Restore Product" : "Archive Product"}
            </div>
            <div className="adm-dim">
              {isArchived
                ? "Restoring moves this product back to DRAFT so you can review and publish it."
                : "Archiving hides this product from the public storefront while preserving order history."}
            </div>
          </div>
          <form action={toggleArchiveProductAction}>
            <input type="hidden" name="id" value={productId} />
            <input type="hidden" name="status" value={isArchived ? "DRAFT" : "ARCHIVED"} />
            <button type="submit" className="adm-btn adm-btn--sm">
              {isArchived ? "Restore to Draft" : "Archive Product"}
            </button>
          </form>
        </div>

        <div
          className="adm-actions"
          style={{
            justifyContent: "space-between",
            paddingTop: 14,
            borderTop: "1px solid var(--adm-border-subtle)",
          }}
        >
          <div>
            <div style={{ fontWeight: 500, color: "var(--adm-danger)" }}>Permanently Delete Product</div>
            <div className="adm-dim">
              {orderItemCount > 0
                ? `Hard delete is disabled because this product has ${orderItemCount} order ${orderItemCount === 1 ? "item" : "items"}. Archive it instead.`
                : "Deletes the product, its packages, and all uploaded media & deliverable files permanently."}
            </div>
          </div>

          {orderItemCount > 0 ? (
            <span className="adm-badge adm-badge--warn">Has orders · Archive only</span>
          ) : (
            <form action={deleteAction}>
              <input type="hidden" name="id" value={productId} />
              <ConfirmButton
                label="Delete Permanently"
                confirmLabel="Yes, Delete"
                prompt="Delete product & files?"
              />
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
