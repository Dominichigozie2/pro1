"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
  type CategoryActionState,
} from "@/app/admin/(panel)/categories/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  code: string | null;
  description: string | null;
  sortOrder: number;
  productCount: number;
};

const emptyState: CategoryActionState = {};

function CategoryEditRow({
  cat,
  onClose,
}: {
  cat: CategoryRow;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState(updateCategoryAction, emptyState);

  useEffect(() => {
    if (state.ok) onClose();
  }, [state.ok, onClose]);

  return (
    <tr>
      <td colSpan={6} style={{ background: "var(--adm-surface-2)", padding: 16 }}>
        <form action={action} className="adm-stack" style={{ gap: 12 }}>
          <input type="hidden" name="id" value={cat.id} />
          {state.error ? (
            <div className="adm-alert adm-alert--err" role="alert">
              <span>{state.error}</span>
            </div>
          ) : null}

          <div className="adm-form-grid adm-form-grid--3">
            <div className="adm-field">
              <label className="adm-label">Name</label>
              <input name="name" required defaultValue={cat.name} className="adm-input" />
            </div>
            <div className="adm-field">
              <label className="adm-label">Slug</label>
              <input name="slug" defaultValue={cat.slug} className="adm-input adm-input--mono" />
            </div>
            <div className="adm-field">
              <label className="adm-label">Mono Code (e.g. BUS)</label>
              <input name="code" maxLength={12} defaultValue={cat.code ?? ""} className="adm-input adm-input--mono" />
            </div>
            <div className="adm-field" style={{ gridColumn: "span 2" }}>
              <label className="adm-label">Description</label>
              <input name="description" defaultValue={cat.description ?? ""} className="adm-input" />
            </div>
            <div className="adm-field">
              <label className="adm-label">Sort Order</label>
              <input
                name="sortOrder"
                type="number"
                defaultValue={cat.sortOrder}
                className="adm-input adm-input--mono"
              />
            </div>
          </div>

          <div className="adm-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm" disabled={pending}>
              {pending ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}

export function CategoriesManager({ categories }: { categories: CategoryRow[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createState, createAction, creating] = useActionState(createCategoryAction, emptyState);
  const [deleteState, deleteAction] = useActionState(deleteCategoryAction, emptyState);
  const createFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (createState.ok) {
      createFormRef.current?.reset();
    }
  }, [createState]);

  return (
    <div className="adm-grid-aside">
      {/* Existing Categories Table */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">All Categories</h2>
          <span className="adm-panel-meta">{categories.length} total</span>
        </div>

        {deleteState.error ? (
          <div style={{ padding: "12px 16px 0" }}>
            <div className="adm-alert adm-alert--err" role="alert">
              <span>{deleteState.error}</span>
            </div>
          </div>
        ) : null}

        {deleteState.ok && deleteState.message ? (
          <div style={{ padding: "12px 16px 0" }}>
            <div className="adm-alert adm-alert--ok" role="status">
              <span>{deleteState.message}</span>
            </div>
          </div>
        ) : null}

        {categories.length === 0 ? (
          <div className="adm-empty">No categories yet. Create one using the form.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Category</th>
                  <th>Slug</th>
                  <th className="adm-right">Order</th>
                  <th className="adm-right">Products</th>
                  <th className="adm-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) =>
                  editingId === cat.id ? (
                    <CategoryEditRow key={cat.id} cat={cat} onClose={() => setEditingId(null)} />
                  ) : (
                    <tr key={cat.id}>
                      <td className="adm-mono" style={{ color: "var(--adm-blue)" }}>
                        {cat.code || "—"}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--adm-text-strong)" }}>{cat.name}</div>
                        {cat.description ? <div className="adm-dim">{cat.description}</div> : null}
                      </td>
                      <td className="adm-mono adm-dim">{cat.slug}</td>
                      <td className="adm-num adm-right">{cat.sortOrder}</td>
                      <td className="adm-num adm-right">
                        {cat.productCount > 0 ? (
                          <Link href={`/admin/products?category=${cat.id}`} className="adm-link">
                            {cat.productCount}
                          </Link>
                        ) : (
                          "0"
                        )}
                      </td>
                      <td className="adm-right">
                        <div className="adm-actions" style={{ justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            className="adm-btn adm-btn--xs"
                            onClick={() => setEditingId(cat.id)}
                          >
                            Edit
                          </button>
                          {cat.productCount > 0 ? (
                            <span
                              className="adm-btn adm-btn--ghost adm-btn--xs"
                              style={{ opacity: 0.45, cursor: "not-allowed" }}
                              title="Cannot delete a category that has products"
                            >
                              In use
                            </span>
                          ) : (
                            <form action={deleteAction}>
                              <input type="hidden" name="id" value={cat.id} />
                              <ConfirmButton
                                label="Delete"
                                confirmLabel="Delete"
                                prompt="Remove?"
                                className="adm-btn adm-btn--danger adm-btn--xs"
                              />
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create Category Panel */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">New Category</h2>
          <span className="adm-panel-meta">Taxonomy</span>
        </div>
        <div className="adm-panel-body">
          <form ref={createFormRef} action={createAction} className="adm-stack" style={{ gap: 14 }}>
            {createState.error ? (
              <div className="adm-alert adm-alert--err" role="alert">
                <span>{createState.error}</span>
              </div>
            ) : null}
            {createState.ok && createState.message ? (
              <div className="adm-alert adm-alert--ok" role="status">
                <span>{createState.message}</span>
              </div>
            ) : null}

            <div className="adm-field">
              <label className="adm-label" htmlFor="cat-name">
                Name <span>Required</span>
              </label>
              <input
                id="cat-name"
                name="name"
                type="text"
                required
                placeholder="Architecture & Interiors"
                className="adm-input"
              />
            </div>

            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="cat-slug">
                  Slug <span>Auto</span>
                </label>
                <input
                  id="cat-slug"
                  name="slug"
                  type="text"
                  placeholder="architecture"
                  className="adm-input adm-input--mono"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="cat-code">
                  Code
                </label>
                <input
                  id="cat-code"
                  name="code"
                  type="text"
                  maxLength={12}
                  placeholder="ARC"
                  className="adm-input adm-input--mono"
                />
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="cat-desc">
                Description
              </label>
              <textarea
                id="cat-desc"
                name="description"
                rows={3}
                placeholder="Short editorial tagline for this category…"
                className="adm-textarea"
              />
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="cat-sort">
                Sort Order
              </label>
              <input
                id="cat-sort"
                name="sortOrder"
                type="number"
                defaultValue={categories.length}
                className="adm-input adm-input--mono"
              />
            </div>

            <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={creating}>
              {creating ? "Creating…" : "Create Category"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
