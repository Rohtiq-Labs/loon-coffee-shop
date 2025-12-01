"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/admin/DashboardLayout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import "./settings.css";

export default function SettingsPage(): React.ReactElement {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "site">("profile");
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [siteSettings, setSiteSettings] = useState({
    tax: 5,
    deliveryCharge: 100,
    currency: "PKR",
    shopName: "Loon Coffee Shop",
    shopAddress: "123 Coffee Street, Karachi, Pakistan",
    shopPhone: "+92 300 1234567",
  });
  const { showSuccess, showError } = useToast();

  const handleProfileSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("Profile updated:", profileData);
    showSuccess("Profile updated successfully!");
  };

  const handleSiteSettingsSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("Site settings updated:", siteSettings);
    showSuccess("Site settings saved successfully!");
  };

  return (
    <DashboardLayout>
      <div className="settings-page">
        <h1 className="page-title">Settings</h1>
        <div className="settings-tabs">
          <button
            onClick={() => setActiveTab("profile")}
            className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab("site")}
            className={`tab-btn ${activeTab === "site" ? "active" : ""}`}
          >
            Site Settings
          </button>
        </div>
        <div className="settings-content">
          {activeTab === "profile" ? (
            <div className="settings-section">
              <h2 className="section-title">Profile Information</h2>
              <form onSubmit={handleProfileSubmit} className="settings-form">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData({ ...profileData, name: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    value={profileData.email}
                    onChange={(e) =>
                      setProfileData({ ...profileData, email: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    value={profileData.currentPassword}
                    onChange={(e) =>
                      setProfileData({ ...profileData, currentPassword: e.target.value })
                    }
                    placeholder="Enter current password to change"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    value={profileData.newPassword}
                    onChange={(e) =>
                      setProfileData({ ...profileData, newPassword: e.target.value })
                    }
                    placeholder="Leave blank to keep current password"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={profileData.confirmPassword}
                    onChange={(e) =>
                      setProfileData({ ...profileData, confirmPassword: e.target.value })
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </form>
            </div>
          ) : (
            <div className="settings-section">
              <h2 className="section-title">Site Settings</h2>
              <form onSubmit={handleSiteSettingsSubmit} className="settings-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="shopName">Shop Name</label>
                    <input
                      type="text"
                      id="shopName"
                      value={siteSettings.shopName}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, shopName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="currency">Currency</label>
                    <select
                      id="currency"
                      value={siteSettings.currency}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, currency: e.target.value })
                      }
                    >
                      <option value="PKR">PKR (₨)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="tax">Tax (%)</label>
                    <input
                      type="number"
                      id="tax"
                      value={siteSettings.tax}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          tax: parseFloat(e.target.value) || 0,
                        })
                      }
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="deliveryCharge">Delivery Charge</label>
                    <input
                      type="number"
                      id="deliveryCharge"
                      value={siteSettings.deliveryCharge}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          deliveryCharge: parseFloat(e.target.value) || 0,
                        })
                      }
                      min="0"
                      step="1"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="shopAddress">Shop Address</label>
                  <textarea
                    id="shopAddress"
                    value={siteSettings.shopAddress}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, shopAddress: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="shopPhone">Shop Phone</label>
                  <input
                    type="tel"
                    id="shopPhone"
                    value={siteSettings.shopPhone}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, shopPhone: e.target.value })
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Save Settings
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

