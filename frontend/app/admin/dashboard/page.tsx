"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import "./dashboard.css";

interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  total: number;
  status: string;
  created_at: string;
  items?: Array<{
    product_name: string;
    quantity: number;
  }>;
}

export default function DashboardPage(): React.ReactElement {
  const [stats, setStats] = useState({
    total_orders: 0,
    pending_orders: 0,
    completed_orders: 0,
    total_revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch stats and orders in parallel
        const [statsResponse, ordersResponse] = await Promise.all([
          api.getOrderStats(),
          api.getOrders(),
        ]);

        if (statsResponse.success && statsResponse.data) {
          setStats(statsResponse.data);
        }

        if (ordersResponse.success && ordersResponse.data && Array.isArray(ordersResponse.data)) {
          // Get first 5 orders
          const orders = ordersResponse.data.slice(0, 5);
          setRecentOrders(orders);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      label: "Total Orders",
      value: stats.total_orders || 0,
      icon: "📦",
      color: "#6f4e37",
    },
    {
      label: "Pending Orders",
      value: stats.pending_orders || 0,
      icon: "⏳",
      color: "#ff9800",
    },
    {
      label: "Completed Orders",
      value: stats.completed_orders || 0,
      icon: "✅",
      color: "#28a745",
    },
    {
      label: "Total Revenue",
      value: formatPrice(parseFloat(stats.total_revenue?.toString() || "0")),
      icon: "💰",
      color: "#d2691e",
    },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="dashboard-page">
          <h1 className="page-title">Dashboard Overview</h1>
          <div className="loading-state">Loading dashboard...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="dashboard-page">
          <h1 className="page-title">Dashboard Overview</h1>
          <div className="error-state">{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-page">
        <h1 className="page-title">Dashboard Overview</h1>
        <div className="stats-grid">
          {statCards.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-icon" style={{ color: stat.color }}>
                {stat.icon}
              </div>
              <div className="stat-content">
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="dashboard-section">
          <h2 className="section-title">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <div className="empty-state">No orders yet</div>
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
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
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
                      <td className="order-total">
                        {formatPrice(parseFloat(order.total.toString()))}
                      </td>
                      <td>
                        <span
                          className={`status-badge status-${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
