"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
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
  const { t } = useLanguage();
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
      label: t.admin.dashboard.totalOrders,
      value: stats.total_orders || 0,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.29 7 12 12 20.71 7" />
          <line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      ),
    },
    {
      label: t.admin.dashboard.pendingOrders,
      value: stats.pending_orders || 0,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      label: t.admin.dashboard.completedOrders,
      value: stats.completed_orders || 0,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ),
    },
    {
      label: t.admin.dashboard.totalRevenue,
      value: formatPrice(parseFloat(stats.total_revenue?.toString() || "0")),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 1v22" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="dashboard-page">
          <div className="page-head">
            <h1 className="page-title">{t.admin.dashboard.title}</h1>
            <p className="page-subtitle">{t.admin.dashboard.subtitle}</p>
          </div>
          <div className="stats-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="stat-card admin-card stat-skeleton">
                <div className="admin-skeleton stat-skel-icon" />
                <div className="stat-skel-body">
                  <div className="admin-skeleton stat-skel-line" />
                  <div className="admin-skeleton stat-skel-line stat-skel-line-lg" />
                </div>
              </div>
            ))}
          </div>
          <div className="dashboard-section admin-card">
            <div className="admin-skeleton table-skel-title" />
            <div className="table-skeleton">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="admin-skeleton table-skel-row" />
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="dashboard-page">
          <div className="page-head">
            <h1 className="page-title">{t.admin.dashboard.title}</h1>
            <p className="page-subtitle">{t.admin.dashboard.subtitle}</p>
          </div>
          <div className="admin-card state-card">
            <div className="state-title">{t.admin.states.somethingWentWrong}</div>
            <div className="state-text">{error}</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-page">
        <div className="page-head">
          <h1 className="page-title">{t.admin.dashboard.title}</h1>
          <p className="page-subtitle">{t.admin.dashboard.subtitle}</p>
        </div>
        <div className="stats-grid">
          {statCards.map((stat) => (
            <div key={stat.label} className="stat-card admin-card">
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-content">
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="dashboard-section admin-card">
          <div className="section-head">
            <h2 className="section-title">{t.admin.dashboard.recentOrders}</h2>
            <div className="section-meta">{t.admin.dashboard.recentOrdersMeta}</div>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-state admin-card state-card">
              <div className="state-title">{t.admin.states.emptyTitle}</div>
              <div className="state-text">{t.admin.dashboard.noOrdersYet}</div>
            </div>
          ) : (
            <div className="table-container">
              <table className="admin-table orders-table">
                <thead>
                  <tr>
                    <th>{t.admin.tables.orderId}</th>
                    <th>{t.admin.tables.customer}</th>
                    <th>{t.admin.tables.items}</th>
                    <th>{t.admin.tables.total}</th>
                    <th>{t.admin.tables.status}</th>
                    <th>{t.admin.tables.date}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-id" data-label={t.admin.tables.orderId}>{order.order_number}</td>
                      <td data-label={t.admin.tables.customer}>
                        <div className="customer-info">
                          <p className="customer-name">{order.customer_name}</p>
                          <p className="customer-phone">{order.customer_phone}</p>
                        </div>
                      </td>
                      <td data-label={t.admin.tables.items}>
                        <div className="order-items">
                          {order.items && order.items.length > 0 ? (
                            order.items.map((item, idx) => (
                              <span key={idx} className="order-item-badge">
                                {item.product_name} (x{item.quantity})
                              </span>
                            ))
                          ) : (
                            <span className="order-item-badge">{t.admin.states.loadingInline}</span>
                          )}
                        </div>
                      </td>
                      <td className="order-total" data-label={t.admin.tables.total}>
                        {formatPrice(parseFloat(order.total.toString()))}
                      </td>
                      <td data-label={t.admin.tables.status}>
                        <span
                          className={`status-badge status-${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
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
