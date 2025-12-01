"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import "./customers.css";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  total_orders: number;
  last_order_date: string;
  orders?: Array<{
    id: number;
    order_number: string;
    total: number;
    status: string;
    created_at: string;
  }>;
}

export default function CustomersPage(): React.ReactElement {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, [searchQuery]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await api.getCustomers(searchQuery || undefined);
      if (response.success && response.data && Array.isArray(response.data)) {
        setCustomers(response.data);
      }
    } catch (err) {
      console.error("Error fetching customers:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (id: number) => {
    try {
      const response = await api.getCustomer(id);
      if (response.success && response.data && typeof response.data === "object") {
        setSelectedCustomer(response.data as Customer);
      }
    } catch (err) {
      console.error("Error fetching customer details:", err);
    }
  };

  if (loading && customers.length === 0) {
    return (
      <DashboardLayout>
        <div className="customers-page">
          <div className="loading-state">Loading customers...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="customers-page">
        <div className="page-header">
          <h1 className="page-title">Customers Management</h1>
        </div>

        <div className="customers-filters">
          <input
            type="text"
            placeholder="Search customers by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {customers.length === 0 ? (
          <div className="empty-state">No customers found</div>
        ) : (
          <div className="table-container">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Total Orders</th>
                  <th>Last Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="customer-name">{customer.name}</td>
                    <td className="customer-email">{customer.email || "—"}</td>
                    <td className="customer-phone">{customer.phone}</td>
                    <td className="customer-address">{customer.address || "—"}</td>
                    <td>
                      <span className="orders-count">{customer.total_orders || 0}</span>
                    </td>
                    <td className="last-order-date">
                      {customer.last_order_date
                        ? new Date(customer.last_order_date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => fetchCustomerDetails(customer.id)}
                          className="btn-action btn-view"
                          aria-label="View customer details"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedCustomer && (
          <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Customer Details</h2>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="modal-close"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>
              <div className="customer-details">
                <div className="detail-section">
                  <h3>Personal Information</h3>
                  <p><strong>Name:</strong> {selectedCustomer.name}</p>
                  {selectedCustomer.email && (
                    <p><strong>Email:</strong> {selectedCustomer.email}</p>
                  )}
                  <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
                  {selectedCustomer.address && (
                    <p><strong>Address:</strong> {selectedCustomer.address}</p>
                  )}
                </div>
                <div className="detail-section">
                  <h3>Order Statistics</h3>
                  <p><strong>Total Orders:</strong> {selectedCustomer.total_orders || 0}</p>
                  {selectedCustomer.last_order_date && (
                    <p>
                      <strong>Last Order Date:</strong>{" "}
                      {new Date(selectedCustomer.last_order_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  )}
                </div>
                {selectedCustomer.orders && selectedCustomer.orders.length > 0 && (
                  <div className="detail-section">
                    <h3>Order History</h3>
                    <div className="order-history">
                      {selectedCustomer.orders.map((order: any) => (
                        <div key={order.id} className="order-history-item">
                          <p>
                            <strong>{order.order_number}</strong> - {formatPrice(parseFloat(order.total.toString()))} - {order.status}
                          </p>
                          <p className="order-date-small">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
