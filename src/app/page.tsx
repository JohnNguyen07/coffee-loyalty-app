'use client';

import { Suspense, useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';
import { menuData, formatVND, type MenuCategory } from '@/data/menu';
import { TIERS_CONFIG, useAuth } from '@/hooks/useAuth';
import {
  useI18n,
  localizeCategory,
  localizeMenuItem,
  localizeTierBonus,
} from '@/lib/i18n/translations';
import Header from '@/components/Header/Header';
import CategoryTabs from '@/components/CategoryTabs/CategoryTabs';
import MenuCard from '@/components/MenuCard/MenuCard';
import CartDrawer from '@/components/CartDrawer/CartDrawer';
import ProfilePanel from '@/components/ProfilePanel/ProfilePanel';
import FloatingCartBar from '@/components/FloatingCartBar/FloatingCartBar';
import GrabWelcomeModal from '@/components/GrabWelcomeModal/GrabWelcomeModal';
import {
  CategorySvgIcon,
  StarSolidIcon,
  SearchIcon,
  TierSvgIcon,
  FlaskIcon,
} from '@/components/Icons/LabIcons';

const STORE_ADDRESS = '124/1 Xô Viết Nghệ Tĩnh, Thạnh Mỹ Tây';
const STORE_GOOGLE_MAPS_URL =
  'https://www.google.com/maps/@10.7963201,106.710408,21z?entry=ttu&g_ep=EgoyMDI2MTEwMy4wIKXMDSoASAFQAw%3D%3D';
const STORE_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=10.7963201,106.710408';
const STORE_EMBED_MAP_URL =
  'https://maps.google.com/maps?q=10.7963201,106.710408&hl=vi&z=19&output=embed';
const STORE_GRABFOOD_URL =
  process.env.NEXT_PUBLIC_GRABFOOD_URL || 'https://r.grab.com/o/Z66SKXzl';

export default function Home() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySignature, setOnlySignature] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [liveCategories, setLiveCategories] = useState<MenuCategory[]>(menuData);

  const { profile } = useAuth();
  const { locale, t } = useI18n();

  // Fetch live menu & prices from database so storefront always stays synced with Admin/POS
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await fetch('/api/menu', { cache: 'no-store' });
        if (!isMounted || !res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          const publicCategories = (data.categories as MenuCategory[])
            .map((cat) => ({
              ...cat,
              items: cat.items.filter((item) => item.posOnly !== true),
            }))
            .filter((cat) => cat.items.length > 0);
          if (publicCategories.length > 0) {
            setLiveCategories(publicCategories);
          }
        }
      } catch {
        // Fallback to static menuData
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // If a customer scans a QR link formatted as https://domain.com/?code=XYZ, forward seamlessly to /scan?code=XYZ
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qrCode = params.get('code');
      if (qrCode && qrCode.trim()) {
        router.replace(`/scan?code=${encodeURIComponent(qrCode.trim())}`);
      }
    }
  }, [router]);

  // Filter categories and items based on search, category tab, and signature toggle
  const displayedCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return liveCategories
      .filter((cat) => activeCategory === 'all' || cat.slug === activeCategory)
      .map((cat) => {
        const localizedCat = localizeCategory(cat, 'en');
        return {
          ...cat,
          items: cat.items.filter((item) => {
            if (item.isAvailable === false) return false;
            const localizedItem = localizeMenuItem(item, 'en');
            const matchesSearch =
              !q ||
              item.name.toLowerCase().includes(q) ||
              (item.description && item.description.toLowerCase().includes(q)) ||
              cat.name.toLowerCase().includes(q) ||
              localizedItem.name.toLowerCase().includes(q) ||
              (localizedItem.description && localizedItem.description.toLowerCase().includes(q)) ||
              localizedCat.name.toLowerCase().includes(q);
            const matchesSig = !onlySignature || Boolean(item.isSignature);
            return matchesSearch && matchesSig;
          }),
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [liveCategories, activeCategory, searchQuery, onlySignature]);

  const totalMatchingItems = displayedCategories.reduce(
    (sum: number, cat: MenuCategory) => sum + cat.items.length,
    0
  );

  return (
    <div className={styles.page}>
      <Header
        onCartClick={() => setCartOpen(true)}
        onProfileClick={() => setProfileOpen(true)}
      />

      <main className={styles.main}>
        {/* ── ZONE 1: EDITORIAL MASTHEAD BAND ── */}
        <section className={styles.editorialMasthead}>
          <div className={styles.mastheadInner}>
            <div className={styles.mastheadLead}>
              <span className={styles.mastheadEyebrow}>{t.home.mastheadEyebrow}</span>
              <h1 className={styles.mastheadTitle}>{t.home.mastheadTitle}</h1>
            </div>

            <div className={styles.mastheadNoteBox}>
              <div className={styles.mastheadNoteTop}>
                <span className={styles.mastheadNoteTag}>
                  <StarSolidIcon size={12} />
                  <span>{t.home.rewardsNoteTag}</span>
                </span>
                <a href="#rewards-ceremony" className={styles.mastheadNoteLink}>
                  {t.home.rewardsNoteLink}
                </a>
              </div>
              <p className={styles.mastheadNoteText}>
                {t.home.rewardsNotePart1}
                <strong>{t.home.rewardsNoteStrong1}</strong>
                {t.home.rewardsNotePart2}
                <strong>{t.home.rewardsNoteStrong2}</strong>
                {t.home.rewardsNotePart3}
                <strong>{t.home.rewardsNoteStrong3}</strong>
                {t.home.rewardsNoteEnd}
              </p>
            </div>
          </div>
        </section>

        {/* ── ZONE 2: MENU CATALOG & INTERACTIVE FILTER BAR ── */}
        <section id="menu-section" className={styles.menuSection}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <span className={styles.sectionEyebrow}>{t.home.menuEyebrow}</span>
              <h2 className={styles.sectionHeading}>{t.home.menuHeading}</h2>
            </div>

            {/* Search & Signature Filter Controls */}
            <div className={styles.filterControls}>
              <div className={styles.searchWrap}>
                <SearchIcon size={16} className={styles.searchIcon} />
                <input
                  type="search"
                  placeholder={t.home.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                  aria-label={t.home.searchAria}
                />
              </div>

              <button
                type="button"
                className={`${styles.signatureFilterPill} ${onlySignature ? styles.signatureFilterActive : ''}`}
                onClick={() => setOnlySignature(!onlySignature)}
                aria-pressed={onlySignature}
              >
                <StarSolidIcon size={13} />
                <span>{t.home.signatureFilter}</span>
              </button>
            </div>
          </div>

          {/* Architectural Underline Category Tabs */}
          <CategoryTabs
            categories={liveCategories}
            activeSlug={activeCategory}
            onSelect={setActiveCategory}
            showAllOption={true}
          />

          {/* Menu Categories & Cards */}
          {totalMatchingItems === 0 ? (
            <div className={styles.emptyMenuBox}>
              <FlaskIcon size={34} className={styles.emptyMenuIcon} />
              <h3 className={styles.emptyMenuTitle}>{t.home.emptyTitle}</h3>
              <p className={styles.emptyMenuText}>{t.home.emptyText}</p>
              <button
                type="button"
                className={styles.btnPrimaryOutlined}
                onClick={() => {
                  setSearchQuery('');
                  setOnlySignature(false);
                  setActiveCategory('all');
                }}
              >
                {t.home.emptyBtn}
              </button>
            </div>
          ) : (
            <div className={styles.categoriesStack}>
              {displayedCategories.map((cat) => {
                const localizedCat = localizeCategory(cat, locale);
                return (
                  <div key={cat.slug} className={styles.categoryBlock}>
                    <div className={styles.categoryHeader}>
                      <div className={styles.categoryTitleGroup}>
                        <span className={styles.categoryIconBadge}>
                          <CategorySvgIcon slug={cat.slug} size={18} />
                        </span>
                        <div>
                          <h3 className={styles.categoryTitle}>{localizedCat.name}</h3>
                          {localizedCat.subtitle && (
                            <p className={styles.categorySubtitle}>{localizedCat.subtitle}</p>
                          )}
                        </div>
                      </div>
                      <span className={styles.categoryCount}>
                        {t.home.itemCount(cat.items.length)}
                      </span>
                    </div>

                    <div className={styles.menuGrid}>
                      {cat.items.map((item, index) => (
                        <MenuCard key={item.id} item={item} index={index} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Official Menu Add-ons & Ingredient Notes Box */}
          <div className={styles.menuNotesGrid}>
            <div className={styles.menuAddonCard}>
              <div className={styles.menuAddonHeader}>
                <span className={styles.menuAddonTitle}>{t.home.addonsTitle}</span>
                <span className={styles.menuAddonSub}>{t.home.addonsSub}</span>
              </div>
              <div className={styles.menuAddonRows}>
                <div className={styles.menuAddonRow}>
                  <span>{t.home.addonCreamFoam}</span>
                  <strong>+5.000đ</strong>
                </div>
                <div className={styles.menuAddonRow}>
                  <span>{t.home.addonMatcha1g}</span>
                  <strong>+5.000đ</strong>
                </div>
              </div>
            </div>

            <div className={styles.menuCraftNoteCard}>
              <p>
                <strong>{t.home.craftColdBrewTitle}</strong> {t.home.craftColdBrewDesc}
              </p>
              <p>
                <strong>{t.home.craftMatchaTitle}</strong> {t.home.craftMatchaDesc}
              </p>
              <p>
                <strong>{t.home.craftMilkTitle}</strong> {t.home.craftMilkDesc}
              </p>
            </div>
          </div>
        </section>

        {/* ── ZONE 3: DEEP ESPRESSO REWARDS BAND ── */}
        <section id="rewards-ceremony" className={styles.rewardsBand}>
          <div className={styles.rewardsBandInner}>
            <div className={styles.rewardsIntro}>
              <div className={styles.rewardsGoldEyebrow}>
                <StarSolidIcon size={13} />
                <span>{t.home.rewardsEyebrow}</span>
              </div>
              <h2 className={styles.rewardsHeadline}>{t.home.rewardsHeadline}</h2>
              <p className={styles.rewardsBody}>
                {t.home.rewardsBodyPart1}
                <strong>{t.home.rewardsBodyStrong1}</strong>
                {t.home.rewardsBodyPart2}
                <strong>{t.home.rewardsBodyStrong2}</strong>
                {t.home.rewardsBodyPart3}
                <strong>{t.home.rewardsBodyStrong3}</strong>
                {t.home.rewardsBodyEnd}
              </p>

              <div className={styles.rewardsCtaGroup}>
                {profile ? (
                  <button
                    type="button"
                    className={styles.btnInvertedWhite}
                    onClick={() => setProfileOpen(true)}
                  >
                    {t.home.walletBtn(formatVND(profile.point_balance || 0))}
                  </button>
                ) : (
                  <>
                    <Link href="/register" className={styles.btnInvertedWhite}>
                      {t.home.registerBtn}
                    </Link>
                    <Link href="/login" className={styles.btnOutlinedOnDark}>
                      <span>{t.home.loginBtn}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* 4-Up Rewards Status Cards */}
            <div className={styles.tiersGrid}>
              {Object.values(TIERS_CONFIG).map((tier, idx) => {
                const isCurrentUserTier =
                  profile?.tier?.code?.toUpperCase() === tier.code;
                return (
                  <div
                    key={tier.code}
                    className={`${styles.tierCard} ${isCurrentUserTier ? styles.tierCardActive : ''}`}
                  >
                    <div className={styles.tierTopStripe} data-tier={tier.code} />
                    <div className={styles.tierHeaderRow}>
                      <span className={styles.tierLevelTag}>
                        {t.home.tierLevelPrefix}
                        {idx + 1}
                      </span>
                      {isCurrentUserTier && (
                        <span className={styles.currentTierPill}>{t.home.yourTierPill}</span>
                      )}
                    </div>
                    <div className={styles.tierTitleRow}>
                      <span className={styles.tierEmblem}>
                        <TierSvgIcon code={tier.code} size={18} />
                      </span>
                      <h3 className={styles.tierName}>{tier.name}</h3>
                    </div>
                    <div className={styles.tierCashbackBig}>
                      {t.home.cashbackWord} {tier.cashbackRate}%
                      <span>{t.home.perOrder}</span>
                    </div>
                    <ul className={styles.tierBenefits}>
                      <li>
                        {t.home.cumulativeSpending}{' '}
                        <strong>
                          {tier.minSpending > 0
                            ? t.home.fromAmount(formatVND(tier.minSpending))
                            : t.home.freeSignUp}
                        </strong>
                      </li>
                      <li>
                        {t.home.tierPerk}{' '}
                        <strong>{localizeTierBonus(tier.code, tier.bonus, locale)}</strong>
                      </li>
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── ZONE 4: EDITORIAL 3-STEP ORDERING GUIDE ── */}
        <section className={styles.stepsSection}>
          <div className={styles.stepsContainer}>
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>01</span>
              <h3 className={styles.stepTitle}>{t.home.step1Title}</h3>
              <p className={styles.stepDesc}>{t.home.step1Desc}</p>
            </div>
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>02</span>
              <h3 className={styles.stepTitle}>{t.home.step2Title}</h3>
              <p className={styles.stepDesc}>{t.home.step2Desc}</p>
            </div>
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>03</span>
              <h3 className={styles.stepTitle}>{t.home.step3Title}</h3>
              <p className={styles.stepDesc}>{t.home.step3Desc}</p>
            </div>
          </div>
        </section>

        {/* ── ZONE 4B: STORE LOCATION & GOOGLE MAPS ── */}
        <section id="store-location" className={styles.locationSection}>
          <div className={styles.locationCard}>
            <div className={styles.locationInfoCol}>
              <span className={styles.locationBadge}>{t.home.locationBadge}</span>
              <h2 className={styles.locationTitle}>{t.home.locationTitle}</h2>
              <p className={styles.locationDesc}>{t.home.locationDesc}</p>

              <div className={styles.locationAddressBox}>
                <div className={styles.locationPinIcon} aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                  </svg>
                </div>
                <div>
                  <div className={styles.locationAddressLabel}>{t.home.storeAddressLabel}</div>
                  <div className={styles.locationAddressText}>{STORE_ADDRESS}</div>
                </div>
              </div>

              <div className={styles.locationActions}>
                <a
                  href={STORE_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.locationDirectionBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21.71 11.29l-9-9a.996.996 0 0 0-1.41 0l-9 9a.996.996 0 0 0 0 1.41l9 9c.39.39 1.02.39 1.41 0l9-9a.996.996 0 0 0 0-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z" />
                  </svg>
                  <span>{t.home.directionsBtn}</span>
                </a>
                <a
                  href={STORE_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimaryOutlined}
                >
                  {t.home.largeMapBtn}
                </a>
                <a
                  href={STORE_GRABFOOD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.locationGrabBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                    <path d="M7 2v20" />
                    <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                  </svg>
                  <span>{t.home.grabBtn}</span>
                </a>
              </div>
            </div>

            <div className={styles.locationMapWrap}>
              <iframe
                src={STORE_EMBED_MAP_URL}
                title={t.home.mapIframeTitle(STORE_ADDRESS)}
                className={styles.locationMapIframe}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      {/* ── ZONE 5: ESPRESSO EDITORIAL FOOTER BOOKEND ── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrandCol}>
              <div className={styles.footerBrand}>
                <div className={styles.footerLogoWrap}>
                  <Image
                    src="/logo-mark.png"
                    alt="Ủ LAB Logo"
                    width={42}
                    height={42}
                    className={styles.footerLogoImg}
                  />
                </div>
                <div>
                  <div className={styles.footerTitle}>Ủ LAB</div>
                  <div className={styles.footerSubtitle}>{t.home.footerSubtitle}</div>
                </div>
              </div>
              <p className={styles.footerDesc}>{t.home.footerDesc}</p>
              <p className={styles.footerDesc}>
                {t.home.footerAddressLabel} <strong>{STORE_ADDRESS}</strong>
              </p>
            </div>

            <div className={styles.footerNavCol}>
              <h4 className={styles.footerColHeading}>{t.home.footerNavHeading}</h4>
              <ul className={styles.footerLinkList}>
                <li>
                  <a href="#menu-section">{t.home.footerNavMenu}</a>
                </li>
                <li>
                  <a href="#rewards-ceremony">{t.home.footerNavRewards}</a>
                </li>
                <li>
                  <a href="#store-location">{t.home.footerNavMap(STORE_ADDRESS)}</a>
                </li>
                <li>
                  <Link href="/register">{t.home.footerNavRegister}</Link>
                </li>
                <li>
                  <Link href="/login">{t.home.footerNavLogin}</Link>
                </li>
              </ul>
            </div>

            <div className={styles.footerConnectCol}>
              <h4 className={styles.footerColHeading}>{t.home.footerConnectHeading}</h4>
              <p className={styles.footerConnectText}>{t.home.footerConnectText}</p>
              <div className={styles.footerSocialRow}>
                <a
                  href={
                    process.env.NEXT_PUBLIC_FACEBOOK_SHARE_URL ||
                    'https://www.facebook.com/share/1PhbkgjNBD/?mibextid=wwXIfr'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerSocialBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>Facebook Fanpage</span>
                </a>

                <a
                  href="https://www.instagram.com/ulab.contact.gmail.com2026/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerSocialBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  <span>Instagram</span>
                </a>

                <a
                  href="https://www.tiktok.com/@ulabcoffee0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerSocialBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>TikTok</span>
                </a>

                <a
                  href="https://m.me/61595629718216"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerMessengerBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.91 1.455 5.513 3.738 7.202V22l3.376-1.853c.913.253 1.884.39 2.886.39 5.523 0 10-4.145 10-9.279C22 6.145 17.523 2 12 2zm1.066 12.477l-2.545-2.715-4.968 2.715 5.464-5.803 2.607 2.715 4.906-2.715-5.464 5.803z" />
                  </svg>
                  <span>{t.home.footerMessenger}</span>
                </a>

                <a
                  href={STORE_GRABFOOD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerGrabBtn}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                    <path d="M7 2v20" />
                    <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                  </svg>
                  <span>{t.home.footerGrab}</span>
                </a>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span className={styles.footerCopy}>{t.home.footerCopy}</span>
            <span className={styles.footerCraftNote}>{STORE_ADDRESS}</span>
          </div>
        </div>
      </footer>

      {/* Floating Espresso Cart Trigger / Bar */}
      <FloatingCartBar onClick={() => setCartOpen(true)} />

      {/* Slide-over Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Slide-over Member Profile & Loyalty Panel */}
      <ProfilePanel isOpen={profileOpen} onClose={() => setProfileOpen(false)} />

      {/* Direct-Order Welcome Popup for customers scanning QR from GrabFood cups (?ref=grab) */}
      <Suspense fallback={null}>
        <GrabWelcomeModal onOpenProfile={() => setProfileOpen(true)} />
      </Suspense>
    </div>
  );
}
