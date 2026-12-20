'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './AdminHeader.module.css';
import { type LocationItem, type UserRbacProfile } from '@/lib/rbac/domain';

interface AdminHeaderProps {
  currentTab: string;
  onToggleSidebar: () => void;
  onSelectTab: (tab: string) => void;
}

export default function AdminHeader({
  currentTab,
  onToggleSidebar,
}: AdminHeaderProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserRbacProfile | null>(null);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [activeLocation, setActiveLocation] = useState<LocationItem | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassText, setShowPassText] = useState(false);
  const [changePassBusy, setChangePassBusy] = useState(false);
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [changePassSuccess, setChangePassSuccess] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const openChangePassModal = () => {
    setProfileOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPassText(false);
    setChangePassError(null);
    setChangePassSuccess(null);
    setShowChangePassModal(true);
  };

  const closeChangePassModal = () => {
    setShowChangePassModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangePassError(null);
    setChangePassSuccess(null);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePassError(null);
    setChangePassSuccess(null);
    if (newPassword.trim().length < 6) {
      setChangePassError('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setChangePassError('Xác nhận mật khẩu mới không khớp.');
      return;
    }
    setChangePassBusy(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setChangePassError(data.error || 'Không thể đổi mật khẩu.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangePassSuccess(data.message || 'Đổi mật khẩu thành công!');
    } catch {
      setChangePassError('Lỗi kết nối máy chủ khi đổi mật khẩu.');
    } finally {
      setChangePassBusy(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const res = await fetch('/api/rbac/profile', { cache: 'no-store' });
        const data = await res.json();
        if (active && data.success && data.profile) {
          setProfile(data.profile);
          const locs: LocationItem[] = data.locations || [];
          setLocations(locs);

          // Find active location based on server activeLocation or assignedLocationIds[0]
          const activeId = data.activeLocationId || data.profile.assignedLocationIds?.[0] || locs[0]?.id;
          const current = data.activeLocation || locs.find((l) => l.id === activeId) || locs[0] || null;
          setActiveLocation(current);
          if (current?.id && typeof window !== 'undefined') {
            localStorage.setItem('ulab_active_location_id', current.id);
          }
        }
      } catch (err) {
        console.warn('AdminHeader fetch profile fallback:', err);
      }
    };

    loadProfile();

    const handleLocationChanged = () => {
      loadProfile();
    };

    window.addEventListener('ulab:location-changed', handleLocationChanged);
    return () => {
      active = false;
      window.removeEventListener('ulab:location-changed', handleLocationChanged);
    };
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Switch Working Location
  const handleSelectLocation = async (loc: LocationItem) => {
    setDropdownOpen(false);
    setProfileOpen(false);
    if (activeLocation?.id === loc.id) return;

    try {
      const res = await fetch('/api/rbac/switch-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locationId: loc.id }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveLocation(loc);
        if (typeof window !== 'undefined') {
          localStorage.setItem('ulab_active_location_id', loc.id);
        }
        window.dispatchEvent(new CustomEvent('ulab:location-changed', { detail: { locationId: loc.id } }));
      }
    } catch (err) {
      console.error('Error switching location in header:', err);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('coffee_active_user');
      router.push('/login');
    }
  };

  // Breadcrumb mapping
  const getBreadcrumbLabel = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Tổng quan vận hành';
      case 'pos':
        return 'Bán hàng POS & Tem QR';
      case 'orders':
        return 'Quản lý đơn hàng';
      case 'products':
        return 'Thực đơn & Giá bán';
      case 'customers':
        return 'Khách hàng & Ví điểm';
      case 'inventory':
        return 'Quản trị kho & Giá vốn';
      case 'revenue':
        return 'Báo cáo doanh thu & Sổ quỹ';
      case 'invoices':
        return 'Hóa đơn điện tử';
      case 'settings':
      case 'locations':
        return 'Cài đặt & Điểm bán (RBAC)';
      case 'loyalty':
        return 'Ủ LAB Rewards®';
      default:
        return 'Quản trị';
    }
  };

  const getRoleClass = (r?: string) => {
    switch (r) {
      case 'OWNER':
        return styles.roleOwner;
      case 'ADMIN':
        return styles.roleAdmin;
      case 'MANAGER':
        return styles.roleManager;
      case 'INVENTORY_STAFF':
        return styles.roleInventory;
      default:
        return styles.roleCashier;
    }
  };

  return (
    <header className={styles.header}>
      {/* ── Left: Hamburger & Breadcrumb ── */}
      <div className={styles.leftSection}>
        <button
          type="button"
          className={styles.menuToggleBtn}
          onClick={onToggleSidebar}
          aria-label="Mở Menu điều hướng"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <nav className={styles.breadcrumbWrap} aria-label="Đường dẫn">
          <span className={styles.breadcrumbRoot}>Ủ LAB</span>
          <span className={styles.breadcrumbSep}>/</span>
          <span className={styles.breadcrumbCurrent}>{getBreadcrumbLabel(currentTab)}</span>
        </nav>
      </div>

      {/* ── Right: Location Selector, Status, User ── */}
      <div className={styles.rightSection}>
        {/* Location Selector (Only displays locations user has permission to access) */}
        <div className={styles.locationSelectorWrap} ref={dropdownRef}>
          <button
            type="button"
            className={styles.locationBtn}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            title="Đổi điểm bán làm việc"
          >
            <svg
              className={styles.locationIcon}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className={styles.locationName}>
              {activeLocation ? activeLocation.name : 'Đang chọn điểm bán...'}
            </span>
            <svg
              className={styles.chevronIcon}
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className={styles.locationDropdown}>
              <div className={styles.dropdownHeader}>
                Điểm Bán Được Cấp Quyền ({locations.length})
              </div>
              {locations.map((loc) => {
                const isActive = activeLocation?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    className={`${styles.locationOption} ${isActive ? styles.locationOptionActive : ''}`}
                    onClick={() => handleSelectLocation(loc)}
                  >
                    <span>{loc.name}</span>
                    {isActive && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
              {locations.length === 0 && (
                <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: '#94a3b8' }}>
                  Không có điểm bán khả dụng
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live System Status */}
        <div className={styles.statusBadge} title="Trạng thái kết nối máy chủ">
          <span className={styles.statusDot} />
          <span>Hệ thống ổn định</span>
        </div>

        {/* User Profile & Logout */}
        <div className={styles.accountWrap} ref={profileRef}>
          <button
            type="button"
            className={styles.profileBtn}
            onClick={() => setProfileOpen((prev) => !prev)}
            title="Xem hồ sơ & quyền hạn phiên đăng nhập"
          >
            <div className={styles.userMeta}>
              <span className={styles.userName}>{profile?.fullName || 'Quản trị viên'}</span>
              <span className={`${styles.roleTag} ${getRoleClass(profile?.role)}`}>
                {profile?.role || 'ADMIN'}
              </span>
            </div>
          </button>

          {profileOpen && (
            <div className={styles.profileDropdown}>
              <div className={styles.profileDropHeader}>
                <div className={styles.profileDropName}>{profile?.fullName || 'Quản trị viên'}</div>
                <div className={styles.profileDropContact}>
                  {profile?.phone || profile?.email || 'Tài khoản hệ thống'}
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`${styles.roleTag} ${getRoleClass(profile?.role)}`}>
                    {profile?.role || 'ADMIN'}
                  </span>
                  {activeLocation && (
                    <span style={{ fontSize: '0.725rem', color: '#00754a', fontWeight: 600 }}>
                      ● {activeLocation.code} ({activeLocation.openingHours || '06:30 - 22:00'})
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.profileDropSectionLabel}>
                Chi nhánh được cấp quyền ({locations.length})
              </div>
              <div className={styles.profileLocList}>
                {locations.map((loc) => {
                  const isActive = activeLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      className={`${styles.locationOption} ${isActive ? styles.locationOptionActive : ''}`}
                      onClick={() => handleSelectLocation(loc)}
                    >
                      <span>{loc.name}</span>
                      {isActive && (
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>✓</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={styles.changePassTrigger}
                onClick={openChangePassModal}
              >
                🔑 Đổi mật khẩu
              </button>
            </div>
          )}

          <button
            type="button"
            className={styles.logoutBtn}
            onClick={handleLogout}
            title="Đăng xuất khỏi hệ thống"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {showChangePassModal && (
        <div
          className={styles.pwModalOverlay}
          onClick={closeChangePassModal}
        >
          <div
            className={styles.pwModalCard}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Đổi mật khẩu tài khoản"
          >
            <div className={styles.pwModalHeader}>
              <h3 className={styles.pwModalTitle}>🔑 Đổi mật khẩu tài khoản</h3>
              <button
                type="button"
                className={styles.pwModalClose}
                onClick={closeChangePassModal}
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleChangePassword}>
              <div className={styles.pwField}>
                <label className={styles.pwLabel}>Mật khẩu hiện tại *</label>
                <div className={styles.pwInputRow}>
                  <input
                    type={showPassText ? 'text' : 'password'}
                    className={styles.pwInput}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Nhập mật khẩu hiện tại"
                    required
                  />
                  <button
                    type="button"
                    className={styles.pwToggleBtn}
                    onClick={() => setShowPassText((v) => !v)}
                  >
                    {showPassText ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <div className={styles.pwField}>
                <label className={styles.pwLabel}>Mật khẩu mới (tối thiểu 6 ký tự) *</label>
                <input
                  type={showPassText ? 'text' : 'password'}
                  className={styles.pwInput}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nhập mật khẩu mới..."
                  minLength={6}
                  required
                />
              </div>

              <div className={styles.pwField}>
                <label className={styles.pwLabel}>Xác nhận mật khẩu mới *</label>
                <input
                  type={showPassText ? 'text' : 'password'}
                  className={styles.pwInput}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới..."
                  minLength={6}
                  required
                />
              </div>

              {changePassError && <div className={styles.pwError}>{changePassError}</div>}
              {changePassSuccess && <div className={styles.pwSuccess}>{changePassSuccess}</div>}

              <div className={styles.pwActions}>
                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={closeChangePassModal}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className={styles.pwPrimaryBtn}
                  disabled={changePassBusy}
                >
                  {changePassBusy ? 'Đang lưu...' : 'Xác nhận đổi mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
