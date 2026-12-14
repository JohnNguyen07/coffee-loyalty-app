'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './CartDrawer.module.css';
import { formatVND, getAddonsForItem, MILK_OPTIONS } from '@/data/menu';
import { useCartStore, type CartItem } from '@/store/cart';
import { useAuth } from '@/hooks/useAuth';
import {
  useI18n,
  localizeMenuItem,
  localizeMilkOption,
  localizeAddonName,
  localizeSizeLabel,
} from '@/lib/i18n/translations';
import {
  ShoppingBagIcon,
  FlaskIcon,
  StarSolidIcon,
  CheckCircleIcon,
} from '@/components/Icons/LabIcons';

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export type FulfillmentType = 'PICKUP' | 'DELIVERY';

interface OrderSuccessInfo {
  code: string;
  text: string;
  customerName?: string;
  customerPhone?: string;
  fulfillmentType?: FulfillmentType;
  totalDue: number;
}

const FANPAGE_ID = process.env.NEXT_PUBLIC_MESSENGER_FANPAGE_ID || '61595629718216';

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback
    }
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch {
    return false;
  }
}

function formatCartItemLabel(ci: CartItem): string {
  const parts: string[] = [ci.sizeLabel];
  if (ci.milkOption) {
    parts.push(ci.milkOption);
  }
  if (ci.addons && ci.addons.length > 0) {
    parts.push(ci.addons.map((a) => `+${a.name}`).join(', '));
  }
  return parts.join(' · ');
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const {
    items,
    pointsToUse,
    setPointsToUse,
    clearCart,
    getSubtotal,
    getTotalDue,
    updateQuantity,
    removeItem,
    updateItemMilk,
    toggleItemAddon,
  } = useCartStore();
  const { profile, spendPoints, refreshProfile } = useAuth();
  const { locale, t } = useI18n();
  const drawerRef = useRef<HTMLDivElement>(null);

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('PICKUP');
  const [customerName, setCustomerName] = useState(profile?.full_name || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [formError, setFormError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessInfo | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [phoneLookupMember, setPhoneLookupMember] = useState<{
    full_name?: string;
    point_balance?: number;
    tier?: { code: string; name: string; cashback_rate: number } | null;
  } | null>(null);

  const subtotal = getSubtotal();
  const activeMember = profile || phoneLookupMember;
  const userPointBalance = profile?.point_balance ?? phoneLookupMember?.point_balance ?? 0;
  const activeTierRate = Number(activeMember?.tier?.cashback_rate) || 3;
  const activeTierName = activeMember?.tier?.name || 'Member';
  const maxUsablePoints = profile ? Math.min(userPointBalance, subtotal) : 0;
  const totalDue = getTotalDue();
  const estimatedOrderCashback = pointsToUse > 0 ? 0 : Math.floor((totalDue * activeTierRate) / 100);

  useEffect(() => {
    const cleanPhone = customerPhone.replace(/[\s\-()]/g, '');
    if (!profile && /^0\d{8,10}$/.test(cleanPhone)) {
      let active = true;
      fetch(`/api/user/by-phone?phone=${encodeURIComponent(cleanPhone)}`)
        .then((res) => res.json())
        .then((data) => {
          if (!active) return;
          if (data?.found && data?.user) {
            setPhoneLookupMember(data.user);
            if (!customerName && data.user.full_name) {
              setCustomerName(data.user.full_name);
            }
          } else {
            setPhoneLookupMember(null);
          }
        })
        .catch(() => {
          if (active) setPhoneLookupMember(null);
        });
      return () => {
        active = false;
      };
    } else {
      setPhoneLookupMember(null);
    }
  }, [customerPhone, profile, customerName]);

  useEffect(() => {
    if (profile?.full_name && !customerName) {
      setCustomerName(profile.full_name);
    }
    if (profile?.phone && !customerPhone) {
      setCustomerPhone(profile.phone);
    }
  }, [profile, customerName, customerPhone]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setOrderSuccess(null);
      setShowPreview(false);
      setFormError('');
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleQuickNote = (chip: string) => {
    if (customerNote.includes(chip)) {
      const updated = customerNote
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && s !== chip)
        .join(', ');
      setCustomerNote(updated);
    } else {
      setCustomerNote(customerNote ? `${customerNote.trim()}, ${chip}` : chip);
    }
  };

  const handleSendOrder = async () => {
    if (items.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim().replace(/[\s\-()]/g, '');
    let cleanAddress = customerAddress.trim();

    if (!cleanName) {
      setFormError(t.cartDrawer.errMissingName);
      return;
    }

    if (!cleanPhone || !/^0\d{8,10}$/.test(cleanPhone)) {
      setFormError(t.cartDrawer.errInvalidPhone);
      return;
    }

    if (!cleanAddress && fulfillmentType === 'DELIVERY') {
      setFormError(t.cartDrawer.errMissingAddress);
      return;
    }

    if (!cleanAddress && fulfillmentType === 'PICKUP') {
      cleanAddress = 'Lấy trực tiếp tại quầy Ủ LAB';
    }

    setFormError('');

    const orderCode = `CF-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderItemsText = items
      .map(
        (ci: CartItem) =>
          `• ${ci.quantity}x ${ci.menuItem.name} (${formatCartItemLabel(ci)}) - ${formatVND(ci.price * ci.quantity)}`
      )
      .join('\n');

    const fulfillmentLabel =
      fulfillmentType === 'DELIVERY' ? '🛵 COD giao tới nhà' : '🏪 Lấy tại quán';

    const customerInfo = `${cleanName} - ${cleanPhone}`;
    const tierInfo = profile?.tier?.name
      ? `${profile.tier.name} (Hoàn ${profile.tier.cashback_rate}%)`
      : null;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} - ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

    const fullText = [
      `🧪 Ủ LAB - ĐƠN ĐẶT HÀNG [#${orderCode}]`,
      `📦 Hình thức: ${fulfillmentLabel}`,
      `👤 Khách hàng: ${customerInfo}`,
      `📍 Địa chỉ / Giờ lấy: ${cleanAddress}`,
      tierInfo ? `⭐ Hạng thành viên: ${tierInfo}` : null,
      `---------------------------------`,
      orderItemsText,
      `---------------------------------`,
      `💰 Tạm tính: ${formatVND(subtotal)}`,
      pointsToUse > 0 ? `🎁 Giảm từ điểm ví: -${formatVND(pointsToUse)}` : null,
      `👉 TỔNG THANH TOÁN: ${formatVND(totalDue)}`,
      customerNote.trim() ? `📝 Ghi chú: ${customerNote.trim()}` : null,
      `---------------------------------`,
      `⏰ Thời gian: ${timeStr}`,
      `🌐 Đặt từ: Website Ủ LAB`,
    ]
      .filter(Boolean)
      .join('\n');

    void copyToClipboard(fullText);

    if (pointsToUse > 0) {
      spendPoints(pointsToUse, orderCode);
    }

    const combinedOrderNote = [
      `[${fulfillmentType === 'DELIVERY' ? 'COD giao tới nhà' : 'Lấy tại quán'}]`,
      `KH: ${cleanName} (${cleanPhone})`,
      `Đ/c: ${cleanAddress}`,
      customerNote.trim() ? `Ghi chú: ${customerNote.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_code: orderCode,
          items: items.map((ci: CartItem) => {
            const optParts: string[] = [];
            if (ci.milkOption) optParts.push(ci.milkOption);
            if (ci.addons && ci.addons.length > 0) {
              optParts.push(ci.addons.map((a) => `+${a.name}`).join(', '));
            }
            const displayProductName =
              optParts.length > 0
                ? `${ci.menuItem.name} [${optParts.join(' · ')}]`
                : ci.menuItem.name;

            return {
              item_id: ci.menuItem.id,
              name: ci.menuItem.name,
              product_name: displayProductName,
              size_label: ci.sizeLabel,
              unit_price: ci.price,
              quantity: ci.quantity,
              milk_option: ci.milkOption,
              addons: (ci.addons || []).map((a) => a.id),
            };
          }),
          points_used: pointsToUse,
          note: combinedOrderNote,
          customer_name: cleanName,
          customer_phone: cleanPhone,
          customer_address: cleanAddress,
          fulfillment_type: fulfillmentType,
          payment_method: fulfillmentType === 'DELIVERY' ? 'COD' : 'CASH',
        }),
      });
      await refreshProfile();
    } catch (err) {
      console.warn('Order DB sync:', err);
    }

    setOrderSuccess({
      code: orderCode,
      text: fullText,
      customerName: cleanName,
      customerPhone: cleanPhone,
      fulfillmentType,
      totalDue,
    });

    clearCart();
  };

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.open : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        className={`${styles.drawer} ${isOpen ? styles.open : ''}`}
        role="dialog"
        aria-label={t.cartDrawer.dialogAria}
      >
        {/* House Green Header Band */}
        <div className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <span className={styles.headerIcon}>
              <ShoppingBagIcon size={18} />
            </span>
            <div>
              <h2 className={styles.title}>{t.cartDrawer.title}</h2>
              <span className={styles.subtitle}>{t.cartDrawer.subtitle}</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t.cartDrawer.closeAria}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Success View */}
        {orderSuccess ? (
          <div className={styles.successView}>
            <div className={styles.successBadgeWrap}>
              <CheckCircleIcon size={36} />
            </div>
            <h3 className={styles.successTitle}>{t.cartDrawer.successTitle}</h3>
            <span className={styles.orderCodeBadge}>
              {t.cartDrawer.orderCodeLabel(orderSuccess.code)}
            </span>
            <p className={styles.successDesc}>{t.cartDrawer.successDesc}</p>

            {/* Delivery vs Pickup Notice */}
            {orderSuccess.fulfillmentType === 'DELIVERY' ? (
              <div className={styles.noticeDeliveryBox}>
                <span className={styles.noticeIcon}>🛵</span>
                <div className={styles.noticeBoxText}>
                  <strong>{t.cartDrawer.deliveryNoticeTitle}</strong>
                  <p>
                    {t.cartDrawer.deliveryNoticeDescBefore}
                    <strong>{orderSuccess.customerPhone}</strong>
                    {t.cartDrawer.deliveryNoticeDescAfter}
                  </p>
                </div>
              </div>
            ) : (
              <div className={styles.noticePickupBox}>
                <span className={styles.noticeIcon}>🏪</span>
                <div className={styles.noticeBoxText}>
                  <strong>{t.cartDrawer.pickupNoticeTitle}</strong>
                  <p>{t.cartDrawer.pickupNoticeDesc}</p>
                </div>
              </div>
            )}

            {/* Direct Contact Channels */}
            <div className={styles.quickContactRow}>
              <a
                href="https://zalo.me/0947038325"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactZaloBtn}
              >
                {t.cartDrawer.chatZalo}
              </a>
              <a
                href="tel:0947038325"
                className={styles.contactCallBtn}
              >
                {t.cartDrawer.hotline}
              </a>
              <a
                href={`https://m.me/${FANPAGE_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactFbBtn}
              >
                {t.cartDrawer.messenger}
              </a>
            </div>

            <div className={styles.successActions}>
              <button
                type="button"
                className={styles.previewToggleBtn}
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? t.cartDrawer.hideSummary : t.cartDrawer.showSummary}
              </button>

              {showPreview && (
                <pre className={styles.messagePreview}>{orderSuccess.text}</pre>
              )}

              <button type="button" className={styles.doneBtn} onClick={onClose}>
                {t.cartDrawer.doneBtn}
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIconCircle}>
              <FlaskIcon size={32} />
            </div>
            <p className={styles.emptyText}>{t.cartDrawer.emptyText}</p>
            <p className={styles.emptySubtext}>{t.cartDrawer.emptySubtext}</p>
            <button type="button" className={styles.emptyBrowseBtn} onClick={onClose}>
              {t.cartDrawer.emptyBrowseBtn}
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable Body */}
            <div className={styles.scrollBody}>
              {/* Cart Items List */}
              <div className={styles.itemsList}>
                {items.map((ci: CartItem) => {
                  const isBottled =
                    ci.sizeLabel === 'Chai' || ci.menuItem.categorySlug === 'cold-brew-chai';
                  const localizedItem = localizeMenuItem(ci.menuItem, locale);
                  return (
                    <div
                      key={ci.cartKey || `${ci.menuItem.id}-${ci.sizeIndex}`}
                      className={styles.cartItem}
                    >
                      <div className={styles.itemThumb}>
                        {ci.menuItem.imageUrl ? (
                          <img
                            src={ci.menuItem.imageUrl}
                            alt={localizedItem.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: 'inherit',
                            }}
                          />
                        ) : (
                          <span className={styles.itemCatBadge}>
                            {ci.menuItem.categorySlug === 'matcha' ? 'MATCHA' : 'BREW'}
                          </span>
                        )}
                      </div>

                      <div className={styles.itemDetails}>
                        <div className={styles.itemHeader}>
                          <h4 className={styles.itemName}>{localizedItem.name}</h4>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() =>
                              removeItem(ci.menuItem.id, ci.sizeIndex, ci.cartKey)
                            }
                            aria-label={t.cartDrawer.removeAria(localizedItem.name)}
                          >
                            &times;
                          </button>
                        </div>

                        <span className={styles.itemMeta}>
                          {t.cartDrawer.sizeLabel}{' '}
                          <strong>{localizeSizeLabel(ci.sizeLabel, locale, 'short')}</strong> (
                          {formatVND(ci.basePrice || ci.price)})
                        </span>

                        {/* Milk Switch inside Cart for designated Matcha items */}
                        {!isBottled && ci.menuItem.hasMilkChoice && (
                          <div className={styles.cartOptRow}>
                            <span className={styles.cartOptLabel}>{t.cartDrawer.milkRowLabel}</span>
                            <div className={styles.cartOptChips}>
                              {MILK_OPTIONS.map((milk) => {
                                const active = (ci.milkOption || 'Sữa thanh trùng') === milk;
                                const displayMilk = localizeMilkOption(milk, locale);
                                return (
                                  <button
                                    key={milk}
                                    type="button"
                                    className={`${styles.cartOptChip} ${active ? styles.cartOptChipActive : ''}`}
                                    onClick={() => updateItemMilk(ci.cartKey, milk)}
                                  >
                                    {active ? `✓ ${displayMilk}` : displayMilk}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Add-on Toggles inside Cart (+ Kem Béo / + 1g Matcha Fuji chỉ cho dòng Matcha — Đồng giá 5.000đ) */}
                        {!isBottled && (
                          <div className={styles.cartOptRow}>
                            <span className={styles.cartOptLabel}>{t.cartDrawer.addonsRowLabel}</span>
                            <div className={styles.cartOptChips}>
                              {getAddonsForItem(ci.menuItem).map((addon) => {
                                const active = (ci.addons || []).some((a) => a.id === addon.id);
                                const displayAddon = localizeAddonName(addon, locale);
                                return (
                                  <button
                                    key={addon.id}
                                    type="button"
                                    className={`${styles.cartOptChip} ${active ? styles.cartOptChipActive : ''}`}
                                    onClick={() => toggleItemAddon(ci.cartKey, addon.id)}
                                  >
                                    {active ? `✓ +${displayAddon}` : `+ ${displayAddon}`}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className={styles.itemFooter}>
                          <div className={styles.qtyControl}>
                            <button
                              type="button"
                              className={styles.qtyBtn}
                              onClick={() =>
                                updateQuantity(
                                  ci.menuItem.id,
                                  ci.sizeIndex,
                                  ci.quantity - 1,
                                  ci.cartKey
                                )
                              }
                              aria-label={t.cartDrawer.decQtyAria}
                            >
                              −
                            </button>
                            <span className={styles.qtyText}>{ci.quantity}</span>
                            <button
                              type="button"
                              className={styles.qtyBtn}
                              onClick={() =>
                                updateQuantity(
                                  ci.menuItem.id,
                                  ci.sizeIndex,
                                  ci.quantity + 1,
                                  ci.cartKey
                                )
                              }
                              aria-label={t.cartDrawer.incQtyAria}
                            >
                              +
                            </button>
                          </div>
                          <span className={styles.itemPrice}>
                            {formatVND(ci.price * ci.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Customer Info & Fulfillment Options */}
              <div className={styles.customerForm}>
                <span className={styles.sectionSmallTitle}>{t.cartDrawer.step1Title}</span>

                {/* Fulfillment Option Selector: 2 choices */}
                <div className={styles.fulfillmentToggle} role="radiogroup" aria-label={t.cartDrawer.fulfillmentGroupAria}>
                  <button
                    type="button"
                    className={`${styles.fulfillmentBtn} ${fulfillmentType === 'PICKUP' ? styles.fulfillmentBtnActive : ''}`}
                    onClick={() => setFulfillmentType('PICKUP')}
                    aria-pressed={fulfillmentType === 'PICKUP'}
                  >
                    <span>{t.cartDrawer.pickupOption}</span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.fulfillmentBtn} ${fulfillmentType === 'DELIVERY' ? styles.fulfillmentBtnActive : ''}`}
                    onClick={() => setFulfillmentType('DELIVERY')}
                    aria-pressed={fulfillmentType === 'DELIVERY'}
                  >
                    <span>{t.cartDrawer.deliveryOption}</span>
                  </button>
                </div>

                {formError && (
                  <div className={styles.formErrorBox} role="alert">
                    {formError}
                  </div>
                )}

                <span className={styles.paymentSectionTitle} style={{ marginTop: 10 }}>
                  {t.cartDrawer.step2Title}
                </span>
                <div className={styles.formRow}>
                  <input
                    type="text"
                    placeholder={t.cartDrawer.namePlaceholder}
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    className={styles.formInput}
                    aria-label={t.cartDrawer.nameAria}
                    required
                  />
                  <input
                    type="tel"
                    placeholder={t.cartDrawer.phonePlaceholder}
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (formError) setFormError('');
                    }}
                    className={styles.formInput}
                    aria-label={t.cartDrawer.phoneAria}
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder={
                    fulfillmentType === 'DELIVERY'
                      ? t.cartDrawer.addressDeliveryPlaceholder
                      : t.cartDrawer.addressPickupPlaceholder
                  }
                  value={customerAddress}
                  onChange={(e) => {
                    setCustomerAddress(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className={styles.formInput}
                  aria-label={t.cartDrawer.addressAria}
                />

                <input
                  type="text"
                  placeholder={t.cartDrawer.notePlaceholder}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  className={styles.noteInput}
                  aria-label={t.cartDrawer.noteAria}
                />
                <div className={styles.quickNotesRow}>
                  {t.cartDrawer.quickNotes.map((chip) => {
                    const active = customerNote.includes(chip);
                    return (
                      <button
                        type="button"
                        key={chip}
                        className={`${styles.quickNotePill} ${active ? styles.quickNoteActive : ''}`}
                        onClick={() => toggleQuickNote(chip)}
                      >
                        {active ? `✓ ${chip}` : `+ ${chip}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gold Rewards Points Redemption */}
              <div className={styles.pointsSection}>
                <div className={styles.pointsHeader}>
                  <span className={styles.pointsLabel}>
                    <StarSolidIcon size={13} className={styles.goldIcon} />
                    <span>{t.cartDrawer.pointsHeader(activeTierName, activeTierRate)}</span>
                  </span>
                  <span className={styles.pointsBalance}>
                    {t.cartDrawer.balanceLabel} <strong>{formatVND(userPointBalance)}</strong>
                  </span>
                </div>
                <div className={styles.pointsInput}>
                  <input
                    type="number"
                    min="0"
                    max={maxUsablePoints}
                    step="1000"
                    value={pointsToUse || ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPointsToUse(Math.min(Math.max(0, val), maxUsablePoints));
                    }}
                    className={styles.input}
                    placeholder={
                      profile
                        ? t.cartDrawer.pointsPlaceholderLoggedIn
                        : t.cartDrawer.pointsPlaceholderGuest
                    }
                    disabled={!profile || maxUsablePoints <= 0}
                    aria-label={t.cartDrawer.pointsInputAria}
                  />
                  <button
                    type="button"
                    className={styles.useAllBtn}
                    onClick={() => setPointsToUse(maxUsablePoints)}
                    disabled={!profile || maxUsablePoints <= 0}
                  >
                    {t.cartDrawer.useAllBtn}
                  </button>
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: '0.775rem',
                    lineHeight: 1.4,
                    color: pointsToUse > 0 ? '#B45309' : '#006241',
                    fontWeight: 600,
                  }}
                >
                  {pointsToUse > 0
                    ? t.cartDrawer.pointsWarningUsed(formatVND(pointsToUse))
                    : t.cartDrawer.pointsHintEarn(
                        formatVND(estimatedOrderCashback),
                        activeTierRate,
                        activeTierName
                      )}
                </div>
              </div>
            </div>

            {/* Sticky Checkout Footer */}
            <div className={styles.footerDock}>
              <div className={styles.summary}>
                <div className={styles.summaryRow}>
                  <span>{t.cartDrawer.summaryFulfillment}</span>
                  <strong>
                    {fulfillmentType === 'DELIVERY'
                      ? t.cartDrawer.deliveryOption
                      : t.cartDrawer.pickupOption}
                  </strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>
                    {t.cartDrawer.summarySubtotal(
                      items.reduce((s: number, i: CartItem) => s + i.quantity, 0)
                    )}
                  </span>
                  <span>{formatVND(subtotal)}</span>
                </div>
                {pointsToUse > 0 && (
                  <div className={`${styles.summaryRow} ${styles.discount}`}>
                    <span>{t.cartDrawer.summaryDiscount}</span>
                    <span>−{formatVND(pointsToUse)}</span>
                  </div>
                )}
                <div className={`${styles.summaryRow} ${styles.total}`}>
                  <span>{t.cartDrawer.summaryTotal}</span>
                  <span>{formatVND(totalDue)}</span>
                </div>
              </div>

              <div className={styles.actions}>
                {fulfillmentType === 'DELIVERY' && (
                  <div className={styles.shipNoticeFooter}>{t.cartDrawer.shipNotice}</div>
                )}
                <button
                  type="button"
                  className={styles.sendBtn}
                  onClick={handleSendOrder}
                  id="cart-send-order-btn"
                >
                  <CheckCircleIcon size={19} />
                  <span>{t.cartDrawer.confirmOrderBtn}</span>
                </button>
                <button type="button" className={styles.clearBtn} onClick={clearCart}>
                  {t.cartDrawer.clearCartBtn}
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
