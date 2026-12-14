'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import styles from './page.module.css';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n/translations';
import Header from '@/components/Header/Header';
import {
  StarSolidIcon,
  GiftIcon,
  QrScanIcon,
  CheckCircleIcon,
  TierSvgIcon,
} from '@/components/Icons/LabIcons';

function RegisterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const prefillPhone = searchParams.get('phone') || '';
  const qrCode = searchParams.get('code') || '';
  const redirect = searchParams.get('redirect') || '/';

  const { register } = useAuth();
  const { t } = useI18n();

  const [form, setForm] = useState({
    full_name: '',
    phone: prefillPhone,
    email: '',
    password: '',
    confirm_password: '',
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status === 'error') setStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.full_name.trim()) {
      setErrorMsg(t.register.errMissingName);
      setStatus('error');
      return;
    }

    const cleanPhone = form.phone.replace(/[\s\-()]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMsg(t.register.errInvalidPhone);
      setStatus('error');
      return;
    }

    if (!form.password || form.password.length < 6) {
      setErrorMsg(t.register.errShortPassword);
      setStatus('error');
      return;
    }

    if (form.password !== form.confirm_password) {
      setErrorMsg(t.register.errMismatchPassword);
      setStatus('error');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setErrorMsg('');

    const res = await register({
      full_name: form.full_name.trim(),
      phone: cleanPhone,
      email: form.email.trim() || undefined,
      password: form.password,
    });

    if (res.success) {
      setStatus('success');
      setTimeout(() => {
        if (qrCode) {
          router.push(
            `/scan?code=${encodeURIComponent(qrCode)}&phone=${encodeURIComponent(cleanPhone)}`
          );
        } else {
          router.push(redirect);
        }
      }, 1500);
    } else {
      setErrorMsg(res.error || t.register.errFallback);
      setStatus('error');
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <Header />

      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.logoWrap}>
              <Image
                src="/logo-mark.png"
                alt="Ủ LAB Logo"
                width={56}
                height={56}
                className={styles.logoImg}
                priority
              />
            </div>
            <div className={styles.eyebrow}>
              <StarSolidIcon size={12} />
              <span>{t.register.eyebrow}</span>
            </div>
            <h1 className={styles.logoText}>{t.register.title}</h1>
            <p className={styles.description}>
              {t.register.descriptionBefore}
              <strong>{t.register.descriptionStrong}</strong>
              {t.register.descriptionAfter}
            </p>
          </div>

          <div className={styles.cardBody}>
            {status === 'success' ? (
              <div className={styles.successState}>
                <div className={styles.successIconWrap}>
                  <CheckCircleIcon size={36} />
                </div>
                <h2 className={styles.successTitle}>{t.register.successTitle}</h2>
                <p className={styles.successText}>
                  {t.register.successTextBefore}
                  <strong>{t.register.successTextStrong}</strong>
                  {t.register.successTextAfter}
                </p>
                <p className={styles.redirectText}>{t.register.redirecting}</p>
              </div>
            ) : (
              <>
                {status === 'error' && errorMsg && (
                  <div className={styles.errorMsg}>{errorMsg}</div>
                )}

                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.field}>
                    <label htmlFor="reg-name" className={styles.label}>
                      {t.register.nameLabel}
                    </label>
                    <input
                      id="reg-name"
                      name="full_name"
                      type="text"
                      placeholder={t.register.namePlaceholder}
                      value={form.full_name}
                      onChange={handleChange}
                      className={styles.input}
                      autoFocus
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="reg-phone" className={styles.label}>
                      {t.register.phoneLabel}
                    </label>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      placeholder={t.register.phonePlaceholder}
                      value={form.phone}
                      onChange={handleChange}
                      className={styles.input}
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="reg-email" className={styles.label}>
                      {t.register.emailLabel}
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      placeholder={t.register.emailPlaceholder}
                      value={form.email}
                      onChange={handleChange}
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="reg-password" className={styles.label}>
                        {t.register.passwordLabel}
                      </label>
                      <input
                        id="reg-password"
                        name="password"
                        type="password"
                        placeholder={t.register.passwordPlaceholder}
                        value={form.password}
                        onChange={handleChange}
                        className={styles.input}
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="reg-confirm" className={styles.label}>
                        {t.register.confirmLabel}
                      </label>
                      <input
                        id="reg-confirm"
                        name="confirm_password"
                        type="password"
                        placeholder={t.register.confirmPlaceholder}
                        value={form.confirm_password}
                        onChange={handleChange}
                        className={styles.input}
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? (
                      <>
                        <span className={styles.btnSpinner} />
                        <span>{t.register.creatingBtn}</span>
                      </>
                    ) : (
                      <>
                        <GiftIcon size={17} />
                        <span>{t.register.submitBtn}</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Gold Lightest Member Benefits Box */}
                <div className={styles.benefits}>
                  <span className={styles.benefitsTitle}>{t.register.benefitsTitle}</span>
                  <div className={styles.benefitsList}>
                    <div className={styles.benefit}>
                      <span className={styles.benefitIcon}>
                        <GiftIcon size={16} />
                      </span>
                      <span>{t.register.benefit1}</span>
                    </div>
                    <div className={styles.benefit}>
                      <span className={styles.benefitIcon}>
                        <QrScanIcon size={16} />
                      </span>
                      <span>{t.register.benefit2}</span>
                    </div>
                    <div className={styles.benefit}>
                      <span className={styles.benefitIcon}>
                        <TierSvgIcon code="GOLD" size={16} />
                      </span>
                      <span>{t.register.benefit3}</span>
                    </div>
                  </div>
                </div>

                <p className={styles.footer}>
                  {t.register.hasAccount}{' '}
                  <button
                    type="button"
                    className={styles.linkBtn}
                    onClick={() =>
                      router.push(
                        `/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`
                      )
                    }
                  >
                    {t.register.loginNow}
                  </button>
                </p>

                <button
                  type="button"
                  className={styles.backBtn}
                  onClick={() => router.push('/')}
                >
                  {t.register.backBtn}
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function RegisterLoadingFallback() {
  const { t } = useI18n();
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <div className={styles.card}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>{t.register.loading}</div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterLoadingFallback />}>
      <RegisterContent />
    </Suspense>
  );
}
