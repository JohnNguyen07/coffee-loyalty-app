'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import styles from './ProfilePanel.module.css';
import { formatVND } from '@/data/menu';
import { useAuth, TIERS_CONFIG } from '@/hooks/useAuth';
import { useI18n, localizeTierBonus } from '@/lib/i18n/translations';
import {
  TierSvgIcon,
  StarSolidIcon,
  QrScanIcon,
  GiftIcon,
  ShoppingBagIcon,
} from '@/components/Icons/LabIcons';

interface ProfilePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const NEXT_TIERS: Record<string, { code: string; name: string; min_spending: number }> = {
  MEMBER: { code: 'SILVER', name: 'Silver', min_spending: 500000 },
  SILVER: { code: 'GOLD', name: 'Gold', min_spending: 1250000 },
  GOLD: { code: 'DIAMOND', name: 'Diamond', min_spending: 6000000 },
};

export default function ProfilePanel({ isOpen, onClose }: ProfilePanelProps) {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { locale, t } = useI18n();
  const [activeTab, setActiveTab] = useState<'history' | 'policy'>('history');
  const [showPwForm, setShowPwForm] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwVisible, setPwVisible] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleMemberPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwFeedback(null);
    if (pwNew.trim().length < 6) {
      setPwFeedback({ text: 'Mật khẩu mới phải có ít nhất 6 ký tự.', isError: true });
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwFeedback({ text: 'Xác nhận mật khẩu mới không khớp.', isError: true });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: pwCurrent,
          newPassword: pwNew,
          confirmPassword: pwConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setPwFeedback({ text: data.error || 'Không thể đổi mật khẩu.', isError: true });
        return;
      }
      setPwCurrent('');
      setPwNew('');
      setPwConfirm('');
      setPwFeedback({ text: data.message || 'Đổi mật khẩu thành công!' });
    } catch {
      setPwFeedback({ text: 'Lỗi kết nối máy chủ khi đổi mật khẩu.', isError: true });
    } finally {
      setPwBusy(false);
    }
  };

  const isLoggedIn = Boolean(profile);

  const currentTierCode = (profile?.tier?.code || 'MEMBER').toUpperCase();
  const isDiamond = currentTierCode === 'DIAMOND';
  const nextTierInfo = isDiamond
    ? null
    : profile?.next_tier || NEXT_TIERS[currentTierCode] || NEXT_TIERS.MEMBER;

  const nextTierMin = nextTierInfo?.min_spending || 500000;
  const currentSpending = profile?.total_spending || 0;
  const progress = nextTierInfo
    ? Math.min(100, Math.max(0, (currentSpending / nextTierMin) * 100))
    : 100;
  const remaining = nextTierInfo ? Math.max(0, nextTierMin - currentSpending) : 0;

  const transactions = profile?.recent_transactions || [];

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleNavigate = (path: string) => {
    onClose();
    router.push(path);
  };

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.open : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`${styles.panel} ${isOpen ? styles.open : ''}`}
        role="dialog"
        aria-label={t.profilePanel.dialogAria}
      >
        <div className={styles.header}>
          <div className={styles.headerTitleWrap}>
            <span className={styles.headerStar}>
              <StarSolidIcon size={16} />
            </span>
            <div>
              <h2 className={styles.title}>{t.profilePanel.title}</h2>
              <span className={styles.subtitle}>{t.profilePanel.subtitle}</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t.profilePanel.closeAria}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.content}>
          {isLoggedIn && profile ? (
            <>
              {/* Starbucks House Green Member Status Card */}
              <div className={styles.memberHeroCard}>
                <div className={styles.userRow}>
                  <div className={styles.avatar}>
                    <span>{(profile.full_name || 'U').charAt(0).toUpperCase()}</span>
                  </div>
                  <div className={styles.userInfo}>
                    <span className={styles.userName}>{profile.full_name}</span>
                    <span className={styles.userEmail}>{profile.phone || profile.email}</span>
                  </div>
                  <div className={styles.tierBadge}>
                    <TierSvgIcon code={currentTierCode} size={14} />
                    <span>{profile.tier?.name || 'Member'}</span>
                  </div>
                </div>

                <div className={styles.pointsDivider} />

                <div className={styles.pointsTop}>
                  <div>
                    <span className={styles.pointsLabel}>{t.profilePanel.pointsBalanceLabel}</span>
                    <div className={styles.pointsValue}>
                      {formatVND(profile.point_balance || 0)}
                    </div>
                  </div>
                  <span className={styles.cashbackPill}>
                    {t.profilePanel.cashbackPill(profile.tier?.cashback_rate || 3)}
                  </span>
                </div>
              </div>

              {/* Counter Phone Loyalty Hint */}
              <div className={styles.scanActionBtn} style={{ cursor: 'default' }}>
                <span className={styles.scanActionIcon}>
                  <QrScanIcon size={20} />
                </span>
                <div className={styles.actionText}>
                  <strong>{t.profilePanel.counterHintTitle}</strong>
                  <small>
                    {t.profilePanel.counterHintDesc(profile.tier?.cashback_rate || 3)}
                  </small>
                </div>
              </div>

              {/* Tier Progression Card */}
              {!isDiamond && nextTierInfo ? (
                <div className={styles.progressCard}>
                  <div className={styles.progressHeader}>
                    <span className={styles.progressLabel}>
                      {t.profilePanel.tierProgressPrefix}
                      <strong>{nextTierInfo.name}</strong>
                    </span>
                    <span className={styles.progressPercent}>{Math.round(progress)}%</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className={styles.progressFooter}>
                    <span>{t.profilePanel.accumulatedLabel(formatVND(currentSpending))}</span>
                    <span>{t.profilePanel.remainingLabel(formatVND(remaining))}</span>
                  </div>
                </div>
              ) : isDiamond ? (
                <div className={styles.maxTierCard}>
                  <TierSvgIcon code="DIAMOND" size={18} />
                  <span>{t.profilePanel.maxTierText}</span>
                </div>
              ) : null}

              {/* History & Tier Policy Tabs */}
              <div className={styles.tabButtons}>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'history' ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab('history')}
                >
                  {t.profilePanel.tabHistory(transactions.length)}
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === 'policy' ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveTab('policy')}
                >
                  {t.profilePanel.tabPolicy}
                </button>
              </div>

              {activeTab === 'history' && (
                <div className={styles.transactionList}>
                  {transactions.length === 0 ? (
                    <div className={styles.txEmpty}>
                      {t.profilePanel.emptyHistoryLine1}
                      <br />
                      {t.profilePanel.emptyHistoryLine2}
                    </div>
                  ) : (
                    transactions.map((tx) => {
                      const isPositive = tx.amount > 0;
                      return (
                        <div key={tx.id} className={styles.transactionItem}>
                          <div
                            className={`${styles.txIconWrap} ${isPositive ? styles.txIconPos : styles.txIconNeg}`}
                          >
                            {isPositive ? (
                              <StarSolidIcon size={15} />
                            ) : (
                              <ShoppingBagIcon size={15} />
                            )}
                          </div>
                          <div className={styles.txDetails}>
                            <span className={styles.txDesc}>{tx.description || tx.type}</span>
                            <span className={styles.txDate}>
                              {new Date(tx.created_at).toLocaleString(
                                locale === 'en' ? 'en-US' : 'vi-VN',
                                {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }
                              )}
                            </span>
                          </div>
                          <span
                            className={`${styles.txAmount} ${isPositive ? styles.txPositive : styles.txNegative}`}
                          >
                            {isPositive ? `+${formatVND(tx.amount)}` : formatVND(tx.amount)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'policy' && (
                <div className={styles.tierList}>
                  {Object.values(TIERS_CONFIG).map((tItem) => (
                    <div
                      key={tItem.code}
                      className={`${styles.tierItem} ${currentTierCode === tItem.code ? styles.tierItemActive : ''}`}
                    >
                      <span className={styles.tierIcon}>
                        <TierSvgIcon code={tItem.code} size={18} />
                      </span>
                      <div className={styles.tierInfo}>
                        <span className={styles.tierName}>{tItem.name}</span>
                        <span className={styles.tierDetail}>
                          {tItem.minSpending > 0
                            ? t.profilePanel.spendThreshold(formatVND(tItem.minSpending))
                            : t.profilePanel.defaultOnSignup}{' '}
                          · {t.profilePanel.cashbackText(tItem.cashbackRate)}
                        </span>
                      </div>
                      <span className={styles.tierBonus}>
                        {localizeTierBonus(tItem.code, tItem.bonus, locale)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className={styles.authSection} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowPwForm((prev) => !prev);
                    setPwFeedback(null);
                    setPwCurrent('');
                    setPwNew('');
                    setPwConfirm('');
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#1e3932',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {showPwForm ? '▲ Đóng đổi mật khẩu' : '🔑 Đổi mật khẩu tài khoản'}
                </button>

                {showPwForm && (
                  <form
                    onSubmit={handleMemberPasswordChange}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid #d4e9e2',
                      background: '#f1f8f5',
                    }}
                  >
                    <input
                      type={pwVisible ? 'text' : 'password'}
                      placeholder="Mật khẩu hiện tại"
                      value={pwCurrent}
                      onChange={(e) => setPwCurrent(e.target.value)}
                      required
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: '0.85rem',
                        background: '#ffffff',
                      }}
                    />
                    <input
                      type={pwVisible ? 'text' : 'password'}
                      placeholder="Mật khẩu mới (≥ 6 ký tự)"
                      value={pwNew}
                      onChange={(e) => setPwNew(e.target.value)}
                      minLength={6}
                      required
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: '0.85rem',
                        background: '#ffffff',
                      }}
                    />
                    <input
                      type={pwVisible ? 'text' : 'password'}
                      placeholder="Xác nhận mật khẩu mới"
                      value={pwConfirm}
                      onChange={(e) => setPwConfirm(e.target.value)}
                      minLength={6}
                      required
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: '0.85rem',
                        background: '#ffffff',
                      }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: '#334155' }}>
                      <input
                        type="checkbox"
                        checked={pwVisible}
                        onChange={(e) => setPwVisible(e.target.checked)}
                      />
                      Hiện mật khẩu
                    </label>
                    {pwFeedback && (
                      <div
                        style={{
                          padding: '7px 10px',
                          borderRadius: 6,
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          background: pwFeedback.isError ? '#fde8e8' : '#dcfce7',
                          color: pwFeedback.isError ? '#9b1c1c' : '#166534',
                        }}
                      >
                        {pwFeedback.text}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={pwBusy}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 8,
                        border: 'none',
                        background: '#006241',
                        color: '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.84rem',
                        cursor: pwBusy ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {pwBusy ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
                    </button>
                  </form>
                )}

                <button type="button" className={styles.signOutBtn} onClick={signOut}>
                  {t.profilePanel.signOutBtn(profile.phone || profile.email || '')}
                </button>
              </div>
            </>
          ) : (
            /* Guest View */
            <>
              <div className={styles.guestWelcomeCard}>
                <div className={styles.guestLogoCircle}>
                  <Image
                    src="/logo-mark.png"
                    alt="Ủ LAB Logo"
                    width={48}
                    height={48}
                    style={{ objectFit: 'contain' }}
                  />
                </div>
                <span className={styles.guestEyebrow}>{t.profilePanel.guestEyebrow}</span>
                <h3 className={styles.guestWelcomeTitle}>{t.profilePanel.guestTitle}</h3>
                <p className={styles.guestWelcomeDesc}>
                  {t.profilePanel.guestDescPart1}
                  <strong>{t.profilePanel.guestDescStrong}</strong>
                  {t.profilePanel.guestDescPart2}
                </p>

                <div className={styles.guestActionRow}>
                  <button
                    type="button"
                    className={styles.registerBtnPrimary}
                    onClick={() => handleNavigate('/register')}
                  >
                    <GiftIcon size={16} />
                    <span>{t.profilePanel.registerBtn}</span>
                  </button>
                  <button
                    type="button"
                    className={styles.loginBtnSecondary}
                    onClick={() => handleNavigate('/login')}
                  >
                    {t.profilePanel.loginBtn}
                  </button>
                </div>
              </div>

              <div className={styles.tierList}>
                <h3 className={styles.sectionTitle}>{t.profilePanel.tierListTitle}</h3>
                {Object.values(TIERS_CONFIG).map((tItem) => (
                  <div key={tItem.code} className={styles.tierItem}>
                    <span className={styles.tierIcon}>
                      <TierSvgIcon code={tItem.code} size={18} />
                    </span>
                    <div className={styles.tierInfo}>
                      <span className={styles.tierName}>{tItem.name}</span>
                      <span className={styles.tierDetail}>
                        {tItem.minSpending > 0
                          ? `≥ ${formatVND(tItem.minSpending)}`
                          : t.profilePanel.starterTier}{' '}
                        · {t.profilePanel.cashbackText(tItem.cashbackRate)}
                      </span>
                    </div>
                    <span className={styles.tierBonus}>
                      {localizeTierBonus(tItem.code, tItem.bonus, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
