import React from "react";
import styles from "./Dashboard.module.css";

const Dashboard = ({ user, onLogout }) => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>🎉 Welcome to Dashboard</h1>
          <button onClick={onLogout} className={styles.logoutButton}>
            🚪 Logout
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.profileCard}>
          <div className={styles.profileHeader}>
            <div className={styles.avatar}>
              {user.fullName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || "👤"}
            </div>
            <h2 className={styles.welcomeText}>
              Hello, {user.fullName || user.email}! 👋
            </h2>
          </div>

          <div className={styles.profileInfo}>
            <h3 className={styles.sectionTitle}>📝 Your Profile Information</h3>
            
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.label}>👤 Full Name:</span>
                <span className={styles.value}>{user.fullName || "Not provided"}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.label}>📧 Email:</span>
                <span className={styles.value}>{user.email || "Not provided"}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.label}>📱 Phone:</span>
                <span className={styles.value}>{user.phone || "Not provided"}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.label}>🎂 Date of Birth:</span>
                <span className={styles.value}>{user.dateOfBirth || "Not provided"}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.label}>👫 Gender:</span>
                <span className={styles.value}>{user.gender || "Not provided"}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.label}>🏠 Address:</span>
                <span className={styles.value}>{user.address || "Not provided"}</span>
              </div>

              {user.bio && (
                <div className={styles.infoItem}>
                  <span className={styles.label}>📄 Bio:</span>
                  <span className={styles.value}>{user.bio}</span>
                </div>
              )}

              <div className={styles.infoItem}>
                <span className={styles.label}>📅 Member Since:</span>
                <span className={styles.value}>
                  {user.registeredAt || new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.statsSection}>
            <h3 className={styles.sectionTitle}>📊 Account Statistics</h3>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>🔐</div>
                <div className={styles.statContent}>
                  <div className={styles.statValue}>Active</div>
                  <div className={styles.statLabel}>Account Status</div>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🎯</div>
                <div className={styles.statContent}>
                  <div className={styles.statValue}>Complete</div>
                  <div className={styles.statLabel}>Profile Status</div>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🛡️</div>
                <div className={styles.statContent}>
                  <div className={styles.statValue}>High</div>
                  <div className={styles.statLabel}>Security Level</div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.actionsSection}>
            <h3 className={styles.sectionTitle}>⚡ Quick Actions</h3>
            <div className={styles.actionButtons}>
              <button className={styles.actionButton}>
                ✏️ Edit Profile
              </button>
              <button className={styles.actionButton}>
                🔒 Change Password
              </button>
              <button className={styles.actionButton}>
                ⚙️ Account Settings
              </button>
              <button className={styles.actionButton}>
                📊 View Activity
              </button>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <p>🚀 Thanks for using our application!</p>
          <p>Need help? <a href="#" className={styles.link}>Contact Support</a></p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;