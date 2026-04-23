"use client";

import React, { useMemo, useState, useEffect } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api, { Order } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAdminUi } from "@/context/AdminUiContext";
import "./orders.css";

type OrderStatus = "Pending" | "Processing" | "Completed" | "Cancelled";

const ORDER_STATUSES: OrderStatus[] = ["Pending", "Processing", "Completed", "Cancelled"];

export default function OrdersPage(): React.ReactElement {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [productFilter, setProductFilter] = useState<string>("All");
  const [isProductMenuOpen, setIsProductMenuOpen] = useState<boolean>(false);
  const { showSuccess, showError } = useToast();
  const { t } = useLanguage();
  const { searchQuery } = useAdminUi();

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const status = statusFilter === "All" ? undefined : statusFilter;
      const response = await api.getOrders(status);
      if (response.success && response.data) {
        setOrders(response.data);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: OrderStatus): Promise<void> => {
    try {
      const response = await api.updateOrderStatus(orderId, newStatus);
      if (response.success) {
        showSuccess(t.admin.orders.statusUpdated.replace("{status}", newStatus));
        await fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      } else {
        showError(response.message || t.admin.orders.failedToUpdateStatus);
      }
    } catch (err: any) {
      console.error("Error updating order status:", err);
      showError(err.message || t.admin.orders.failedToUpdateStatus);
    }
  };

  const fetchOrderDetails = async (id: number) => {
    try {
      const response = await api.getOrder(id);
      if (response.success && response.data) {
        setSelectedOrder(response.data);
      }
    } catch (err) {
      console.error("Error fetching order details:", err);
    }
  };

  const statusCounts = useMemo(() => {
    const base = {
      all: orders.length,
      pending: 0,
      processing: 0,
      completed: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      const key = o.status?.toLowerCase() as keyof typeof base;
      if (key in base) base[key] += 1;
    });
    return base;
  }, [orders]);

  const availableProducts = useMemo(() => {
    const names = new Set<string>();
    orders.forEach((o) => {
      o.items?.forEach((it) => {
        if (it.product_name) names.add(it.product_name);
      });
    });
    return ["All", ...Array.from(names).sort((a, b) => a.localeCompare(b))];
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        !q ||
        order.order_number?.toLowerCase().includes(q) ||
        order.customer_name?.toLowerCase().includes(q) ||
        order.customer_phone?.toLowerCase().includes(q) ||
        order.customer_address?.toLowerCase().includes(q) ||
        order.status?.toLowerCase().includes(q) ||
        order.items?.some((it) => it.product_name?.toLowerCase().includes(q));

      const matchesProduct =
        productFilter === "All" ||
        order.items?.some((it) => it.product_name === productFilter);

      return matchesSearch && matchesProduct;
    });
  }, [orders, productFilter, searchQuery]);

  const exportCsv = (): void => {
    try {
      const headers = [
        t.admin.tables.orderId,
        t.admin.tables.customer,
        t.admin.tables.address,
        t.admin.tables.items,
        t.admin.tables.total,
        t.admin.tables.status,
        t.admin.tables.date,
      ];

      const escapeCell = (value: unknown): string => {
        const s = String(value ?? "");
        const escaped = s.replaceAll('"', '""');
        return `"${escaped}"`;
      };

      const rows = filteredOrders.map((o) => {
        const items = o.items?.map((it) => `${it.product_name} (x${it.quantity})`).join("; ") || "";
        const date = new Date(o.created_at).toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
        return [
          o.order_number,
          o.customer_name,
          o.customer_address,
          items,
          formatPrice(parseFloat(o.total.toString())),
          o.status,
          date,
        ].map(escapeCell).join(",");
      });

      const csv = [headers.map(escapeCell).join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "orders.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      showError(err?.message || t.admin.orders.exportFailed);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="orders-page">
          <div className="admin-card state-card">
            <div className="admin-skeleton table-skel-title" />
            <div className="table-skeleton">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="admin-skeleton table-skel-row" />
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="orders-page">
        <div className="orders-tabs">
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className={`orders-tab ${statusFilter === "All" ? "active" : ""}`}
          >
            <span className="orders-tab-label">{t.admin.orders.filters.all}</span>
            <span className="orders-tab-count">{statusCounts.all}</span>
          </button>
          {ORDER_STATUSES.map((status) => {
            const key = status.toLowerCase() as "pending" | "processing" | "completed" | "cancelled";
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`orders-tab ${statusFilter === status ? "active" : ""}`}
              >
                <span className="orders-tab-label">{t.admin.orders.filters[key]}</span>
                <span className="orders-tab-count">{statusCounts[key]}</span>
              </button>
            );
          })}
          <div className="orders-tabs-spacer" />
          <div className="orders-results" aria-live="polite">
            {t.admin.orders.resultsSummary
              .replace("{from}", filteredOrders.length === 0 ? "0" : "1")
              .replace("{to}", filteredOrders.length.toString())
              .replace("{total}", filteredOrders.length.toString())}
          </div>
        </div>

        <div className="orders-toolbar admin-card">
          <div className="orders-search">
            <svg className="orders-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              className="orders-search-input"
              value={searchQuery}
              readOnly
              aria-label={t.admin.topbar.searchAriaLabel}
              placeholder={t.admin.orders.searchHint}
            />
          </div>

          <div className="orders-actions">
            <div className="orders-view-toggle" aria-label={t.admin.orders.viewToggleAriaLabel}>
              <button type="button" className="view-btn active" aria-label={t.admin.orders.viewListAriaLabel}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <circle cx="4" cy="6" r="1" />
                  <circle cx="4" cy="12" r="1" />
                  <circle cx="4" cy="18" r="1" />
                </svg>
              </button>
              <button type="button" className="view-btn" aria-label={t.admin.orders.viewGridAriaLabel} disabled>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </button>
            </div>

            <div className="orders-filter">
              <button
                type="button"
                className={`orders-filter-btn ${isProductMenuOpen ? "open" : ""}`}
                onClick={() => setIsProductMenuOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={isProductMenuOpen}
              >
                <span className="orders-filter-label">{t.admin.orders.productFilterLabel}</span>
                <span className="orders-filter-value">{productFilter === "All" ? t.admin.orders.allProducts : productFilter}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {isProductMenuOpen && (
                <div className="orders-filter-menu" role="listbox" aria-label={t.admin.orders.productFilterMenuAriaLabel}>
                  {availableProducts.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`orders-filter-item ${productFilter === name ? "active" : ""}`}
                      onClick={() => {
                        setProductFilter(name);
                        setIsProductMenuOpen(false);
                      }}
                      role="option"
                      aria-selected={productFilter === name}
                    >
                      {name === "All" ? t.admin.orders.allProducts : name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className="orders-action-btn" onClick={exportCsv} aria-label={t.admin.orders.exportAriaLabel}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {t.admin.orders.export}
            </button>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="admin-card state-card">
            <div className="state-title">{t.admin.states.emptyTitle}</div>
            <div className="state-text">{t.admin.orders.empty}</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="admin-table orders-table">
              <thead>
                <tr>
                  <th>{t.admin.tables.orderId}</th>
                  <th>{t.admin.tables.customer}</th>
                  <th>{t.admin.tables.address}</th>
                  <th>{t.admin.tables.product}</th>
                  <th>{t.admin.tables.total}</th>
                  <th>{t.admin.tables.status}</th>
                  <th>{t.admin.tables.date}</th>
                  <th>{t.admin.tables.actions}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id" data-label={t.admin.tables.orderId}>{order.order_number}</td>
                    <td data-label={t.admin.tables.customer}>
                      <div className="customer-cell">
                        <div className="customer-avatar" aria-hidden="true">
                          {order.customer_name?.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="customer-info">
                          <p className="customer-name">{order.customer_name}</p>
                          <p className="customer-phone">{order.customer_phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="order-address" data-label={t.admin.tables.address}>
                      {order.customer_address || "—"}
                    </td>
                    <td data-label={t.admin.tables.product}>
                      <div className="order-products">
                        {order.items && order.items.length > 0 ? (
                          <>
                            <div className="order-product-name">{order.items[0].product_name}</div>
                            <div className="order-product-meta">
                              {order.items.length > 1
                                ? t.admin.orders.moreItems.replace("{count}", (order.items.length - 1).toString())
                                : t.admin.orders.singleItem}
                            </div>
                          </>
                        ) : (
                          <span className="order-product-meta">{t.admin.states.loadingInline}</span>
                        )}
                      </div>
                    </td>
                    <td className="order-total" data-label={t.admin.tables.total}>{formatPrice(parseFloat(order.total.toString()))}</td>
                    <td data-label={t.admin.tables.status}>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusUpdate(order.id, e.target.value as OrderStatus)
                        }
                        className={`status-select status-${order.status.toLowerCase()}`}
                        aria-label={t.admin.orders.statusAriaLabel}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {t.admin.orders.filters[status.toLowerCase() as "pending" | "processing" | "completed" | "cancelled"]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="order-date" data-label={t.admin.tables.date}>
                      {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td data-label={t.admin.tables.actions}>
                      <button
                        onClick={() => fetchOrderDetails(order.id)}
                        className="btn-action btn-view"
                        aria-label={t.admin.orders.viewAriaLabel}
                      >
                        {t.admin.orders.view}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedOrder && (
          <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{t.admin.orders.detailsTitle.replace("{order}", selectedOrder.order_number)}</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="modal-close"
                  aria-label={t.admin.common.close}
                >
                  ×
                </button>
              </div>
              <div className="order-details">
                <div className="detail-section">
                  <h3>{t.admin.orders.customerInfo}</h3>
                  <p><strong>{t.admin.orders.nameLabel}:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>{t.admin.orders.phoneLabel}:</strong> {selectedOrder.customer_phone}</p>
                  {selectedOrder.customer_email && (
                    <p><strong>{t.admin.orders.emailLabel}:</strong> {selectedOrder.customer_email}</p>
                  )}
                  <p><strong>{t.admin.orders.addressLabel}:</strong> {selectedOrder.customer_address}</p>
                </div>
                <div className="detail-section">
                  <h3>{t.admin.orders.orderItems}</h3>
                  <div className="order-items-list">
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="order-item-row">
                          <span>{item.product_name}</span>
                          <span>× {item.quantity}</span>
                          <span>{formatPrice(parseFloat(item.subtotal.toString()))}</span>
                        </div>
                      ))
                    ) : (
                      <p>{t.admin.orders.loadingItems}</p>
                    )}
                  </div>
                  <div className="order-total-row">
                    <strong>{t.admin.orders.totalLabel}: {formatPrice(parseFloat(selectedOrder.total.toString()))}</strong>
                  </div>
                </div>
                {selectedOrder.notes && (
                  <div className="detail-section">
                    <h3>{t.admin.orders.orderNotes}</h3>
                    <p>{selectedOrder.notes}</p>
                  </div>
                )}
                <div className="detail-section">
                  <h3>{t.admin.orders.statusTitle}</h3>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleStatusUpdate(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className={`status-select status-${selectedOrder.status.toLowerCase()}`}
                    aria-label={t.admin.orders.statusAriaLabel}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {t.admin.orders.filters[status.toLowerCase() as "pending" | "processing" | "completed" | "cancelled"]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
