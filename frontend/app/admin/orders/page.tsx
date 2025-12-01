"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import "./orders.css";

type OrderStatus = "Pending" | "Processing" | "Completed" | "Cancelled";

interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_email?: string;
  total: number;
  status: OrderStatus;
  created_at: string;
  notes?: string;
  items?: Array<{
    product_name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}

const ORDER_STATUSES: OrderStatus[] = ["Pending", "Processing", "Completed", "Cancelled"];

export default function OrdersPage(): React.ReactElement {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { showSuccess, showError } = useToast();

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
        showSuccess(`Order status updated to ${newStatus}`);
        await fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      } else {
        showError(response.message || "Failed to update order status");
      }
    } catch (err: any) {
      console.error("Error updating order status:", err);
      showError(err.message || "Failed to update order status");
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

  if (loading) {
    return (
      <DashboardLayout>
        <div className="orders-page">
          <div className="loading-state">Loading orders...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="orders-page">
        <div className="page-header">
          <h1 className="page-title">Orders Management</h1>
          <div className="status-filters">
            <button
              onClick={() => setStatusFilter("All")}
              className={`filter-btn ${statusFilter === "All" ? "active" : ""}`}
            >
              All
            </button>
            {ORDER_STATUSES.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`filter-btn ${statusFilter === status ? "active" : ""}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">No orders found</div>
        ) : (
          <div className="table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">{order.order_number}</td>
                    <td>
                      <div className="customer-info">
                        <p className="customer-name">{order.customer_name}</p>
                        <p className="customer-phone">{order.customer_phone}</p>
                      </div>
                    </td>
                    <td>
                      <div className="order-items">
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item, idx) => (
                            <span key={idx} className="order-item-badge">
                              {item.product_name} (x{item.quantity})
                            </span>
                          ))
                        ) : (
                          <span className="order-item-badge">Loading...</span>
                        )}
                      </div>
                    </td>
                    <td className="order-total">{formatPrice(parseFloat(order.total.toString()))}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusUpdate(order.id, e.target.value as OrderStatus)
                        }
                        className={`status-select status-${order.status.toLowerCase()}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="order-date">
                      {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      <button
                        onClick={() => fetchOrderDetails(order.id)}
                        className="btn-action btn-view"
                        aria-label="View order details"
                      >
                        View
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
                <h2>Order Details - {selectedOrder.order_number}</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="modal-close"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>
              <div className="order-details">
                <div className="detail-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
                  {selectedOrder.customer_email && (
                    <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                  )}
                  <p><strong>Address:</strong> {selectedOrder.customer_address}</p>
                </div>
                <div className="detail-section">
                  <h3>Order Items</h3>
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
                      <p>Loading items...</p>
                    )}
                  </div>
                  <div className="order-total-row">
                    <strong>Total: {formatPrice(parseFloat(selectedOrder.total.toString()))}</strong>
                  </div>
                </div>
                {selectedOrder.notes && (
                  <div className="detail-section">
                    <h3>Order Notes</h3>
                    <p>{selectedOrder.notes}</p>
                  </div>
                )}
                <div className="detail-section">
                  <h3>Status</h3>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleStatusUpdate(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className={`status-select status-${selectedOrder.status.toLowerCase()}`}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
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
