'use client';

import { useState, useRef } from 'react';
import styles from './MenuCard.module.css';
import {
  MenuItem,
  MILK_OPTIONS,
  type MilkOption,
  formatVND,
  getAddonsForItem,
} from '@/data/menu';
import { useCartStore } from '@/store/cart';
import {
  useI18n,
  localizeMenuItem,
  localizeSizeLabel,
  localizeMilkOption,
  localizeAddonName,
} from '@/lib/i18n/translations';
import {
  DrinkIllustration,
  CupSizeIcon,
} from '@/components/Icons/LabIcons';

interface MenuCardProps {
  item: MenuItem;
  index: number;
}

export default function MenuCard({ item, index }: MenuCardProps) {
  const [selectedSize, setSelectedSize] = useState(0);
  const [selectedMilk, setSelectedMilk] = useState<MilkOption>('Sữa thanh trùng');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const cardRef = useRef<HTMLDivElement>(null);
  const { locale, t } = useI18n();
  const localized = localizeMenuItem(item, locale);

  const isBottled =
    item.categorySlug === 'cold-brew-chai' ||
    item.sizes[selectedSize]?.label === 'Chai';

  const availableAddons = isBottled ? [] : getAddonsForItem(item);
  const basePrice = item.sizes[selectedSize]?.price || item.sizes[0].price;
  const addonTotal = isBottled
    ? 0
    : selectedAddons.reduce((sum, id) => {
        const found = availableAddons.find((a) => a.id === id);
        return sum + (found ? found.price : 0);
      }, 0);
  const currentPrice = basePrice + addonTotal;
  const estimatedCashback = Math.round(currentPrice * 0.05);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleAdd = () => {
    addItem(item, selectedSize, {
      milkOption: item.hasMilkChoice ? selectedMilk : undefined,
      addons: isBottled ? [] : selectedAddons,
    });
    setIsAdding(true);
    setTimeout(() => setIsAdding(false), 650);
  };

  const getCategoryClass = () => {
    if (item.categorySlug === 'matcha') return styles.matcha;
    if (item.categorySlug === 'cold-brew') return styles.coldBrew;
    return styles.cannedBrew;
  };

  const badgeText = item.badgeLabel || (item.tag === 'Special' ? 'Special' : 'Signature');

  return (
    <article
      ref={cardRef}
      className={`${styles.card} ${getCategoryClass()}`}
      style={{ animationDelay: `${index * 40}ms` }}
      id={`menu-card-${item.id}`}
    >
      {/* Clean Uninterrupted Studio Photography / Illustration Area */}
      <div className={`${styles.imageArea} ${item.imageUrl ? styles.imageAreaPhoto : ''}`}>
        {item.imageUrl ? (
          <div className={styles.photoWrap}>
            <img
              src={item.imageUrl}
              alt={localized.name}
              className={styles.productPhoto}
              loading="lazy"
            />
          </div>
        ) : (
          <div className={styles.illustrationWrap}>
            <DrinkIllustration
              itemId={item.id}
              categorySlug={item.categorySlug}
              className={styles.drinkSvg}
            />
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={styles.content}>
        {/* Editorial Inline Metadata Row (Replaces floating image pills) */}
        <div className={styles.metaRow}>
          {item.isSignature ? (
            <span className={styles.signatureLabel}>{badgeText}</span>
          ) : localized.tag ? (
            <span className={styles.craftLabel}>{localized.tag}</span>
          ) : (
            <span className={styles.craftLabel}>{localized.category}</span>
          )}
          <span className={styles.rewardsLabel} title={t.menuCard.pointsTitle}>
            {t.menuCard.pointsText(formatVND(estimatedCashback))}
          </span>
        </div>

        <div className={styles.headerInfo}>
          <h3 className={styles.name}>{localized.name}</h3>
          {localized.description && (
            <p className={styles.description}>{localized.description}</p>
          )}
        </div>

        {/* Segmented Hairline Size Selector */}
        <div className={styles.sizeRow} role="group" aria-label={t.menuCard.chooseSizeAria(localized.name)}>
          {item.sizes.map((size, i) => {
            const isSelected = selectedSize === i;
            const cleanLabel = size.label.replace(/\(|\)/g, '').replace('Lon ', '');
            const displaySize = localizeSizeLabel(size.label, locale, 'card');

            return (
              <button
                type="button"
                key={size.label}
                className={`${styles.sizeBtn} ${isSelected ? styles.sizeActive : ''}`}
                onClick={() => setSelectedSize(i)}
                aria-pressed={isSelected}
              >
                <span className={styles.cupIconRing}>
                  <CupSizeIcon sizeLabel={cleanLabel} active={isSelected} />
                </span>
                <span className={styles.sizeMeta}>
                  <span className={styles.sizeLabelText}>{displaySize}</span>
                  <span className={styles.sizeSubPrice}>{formatVND(size.price)}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Free Milk Switch for Designated Matcha Items */}
        {!isBottled && item.hasMilkChoice && (
          <div className={styles.customGroup}>
            <span className={styles.customLabel}>{t.menuCard.milkChoiceLabel}</span>
            <div className={styles.customPills}>
              {MILK_OPTIONS.map((milk) => {
                const active = selectedMilk === milk;
                const displayMilk = localizeMilkOption(milk, locale);
                return (
                  <button
                    key={milk}
                    type="button"
                    className={`${styles.customPill} ${active ? styles.customPillActive : ''}`}
                    onClick={() => setSelectedMilk(milk)}
                    aria-pressed={active}
                  >
                    {active ? `✓ ${displayMilk}` : displayMilk}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Add-ons (+ Kem Béo cho mọi món ly / + 1g Matcha Fuji chỉ cho dòng Matcha — Đồng giá 5.000đ) */}
        {!isBottled && availableAddons.length > 0 && (
          <div className={styles.customGroup}>
            <span className={styles.customLabel}>{t.menuCard.addonsLabel}</span>
            <div className={styles.customPills}>
              {availableAddons.map((addon) => {
                const active = selectedAddons.includes(addon.id);
                const displayAddon = localizeAddonName(addon, locale);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    className={`${styles.customPill} ${active ? styles.customPillActive : ''}`}
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={active}
                  >
                    {active ? `✓ +${displayAddon}` : `+ ${displayAddon}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price & Architectural Action Footer */}
        <div className={styles.footer}>
          <div className={styles.priceBlock}>
            <span className={styles.priceLabel}>
              {addonTotal > 0 ? t.menuCard.priceWithAddon(formatVND(addonTotal)) : t.menuCard.unitPrice}
            </span>
            <span className={styles.price}>{formatVND(currentPrice)}</span>
          </div>

          <button
            type="button"
            className={`${styles.addBtn} ${isAdding ? styles.adding : ''}`}
            onClick={handleAdd}
            aria-label={t.menuCard.addAria(localized.name, localizeSizeLabel(item.sizes[selectedSize]?.label || '', locale, 'short'))}
          >
            {isAdding ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{t.menuCard.added}</span>
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>{t.menuCard.add}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
