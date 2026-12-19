'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n/translations';
import styles from './GrabWelcomeModal.module.css';

interface GrabWelcomeModalProps {
  onOpenProfile: () => void;
}

const FACEBOOK_URL =
  process.env.NEXT_PUBLIC_FACEBOOK_SHARE_URL ||
  'https://www.facebook.com/share/1PhbkgjNBD/?mibextid=wwXIfr';
const MESSENGER_URL = 'https://m.me/61595629718216';
const ZALO_URL = 'https://zalo.me/0947038325';

export default function GrabWelcomeModal({ onOpenProfile }: GrabWelcomeModalProps) {
  const searchParams = useSearchParams();
  const { profile } = useAuth();
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(false);

  const refParam = (searchParams.get('ref') || searchParams.get('from') || '').trim().toLowerCase();
  const isGrabReferral = refParam === 'grab' || refParam === 'grabfood';

  if (!isGrabReferral || dismissed) {
    return null;
  }

  const cleanGrabParamFromUrl = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('ref');
    url.searchParams.delete('from');
    const nextSearch = url.searchParams.toString();
    const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const handleClose = () => {
    setDismissed(true);
    cleanGrabParamFromUrl();
  };

  const handleBrowseMenu = () => {
    handleClose();
    if (typeof document !== 'undefined') {
      document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="grab-welcome-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className={styles.modal}>
        <button
          type="button"
          className={styles.closeBtn}
          aria-label={t.grabWelcome.closeAria}
          onClick={handleClose}
        >
          ×
        </button>

        <div className={styles.eyebrowRow}>
          <Image
            src="/logo-mark.png"
            alt="Ủ LAB"
            width={34}
            height={34}
            className={styles.logoMark}
          />
          <span className={styles.eyebrow}>{t.grabWelcome.eyebrow}</span>
        </div>

        <h2 id="grab-welcome-title" className={styles.title}>
          {t.grabWelcome.title}
        </h2>
        <p className={styles.subtitle}>{t.grabWelcome.subtitle}</p>

        <ul className={styles.benefits}>
          <li className={styles.benefitItem}>
            <span className={styles.benefitCheck} aria-hidden="true">✓</span>
            <span>{t.grabWelcome.benefitPrice}</span>
          </li>
          <li className={styles.benefitItem}>
            <span className={styles.benefitCheck} aria-hidden="true">✓</span>
            <span>{t.grabWelcome.benefitLoyalty}</span>
          </li>
          <li className={styles.benefitItem}>
            <span className={styles.benefitCheck} aria-hidden="true">✓</span>
            <span>{t.grabWelcome.benefitChannels}</span>
          </li>
        </ul>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryBtn} onClick={handleBrowseMenu}>
            {t.grabWelcome.ctaOrderDirect}
          </button>

          {profile ? (
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                handleClose();
                onOpenProfile();
              }}
            >
              {t.grabWelcome.ctaWallet}
            </button>
          ) : (
            <Link href="/register" className={styles.secondaryBtn} onClick={cleanGrabParamFromUrl}>
              {t.grabWelcome.ctaRegister}
            </Link>
          )}
        </div>

        <div className={styles.socialDivider}>{t.grabWelcome.socialLabel}</div>
        <div className={styles.socialRow}>
          <a
            href={MESSENGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.socialLink} ${styles.socialMessenger}`}
          >
            Messenger
          </a>
          <a
            href={ZALO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.socialLink} ${styles.socialZalo}`}
          >
            Zalo
          </a>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            Fanpage
          </a>
        </div>

        <p className={styles.note}>{t.grabWelcome.note}</p>
      </div>
    </div>
  );
}
