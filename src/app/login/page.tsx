'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import styles from './page.module.css';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/lib/i18n/translations';
import Header from '@/components/Header/Header';
import { StarSolidIcon } from '@/components/Icons/LabIcons';

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirect = searchParams.get('redirect') || '/';

  const { login } = useAuth();
  const { t } = useI18n();

  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!account.trim()) {
      setErrorMsg(t.login.errMissingAccount);
      return;
    }

    if (!password) {
      setErrorMsg(t.login.errMissingPassword);
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await login({ account: account.trim(), password });

    if (res.success) {
      const isStaffOrAdmin = res.user?.role === 'ADMIN' || String(res.user?.role) !== 'USER';
      const targetUrl = (isStaffOrAdmin && redirect === '/') ? '/admin' : redirect;
      window.location.href = targetUrl;
    } else {
      setErrorMsg(res.error || t.login.errInvalidCredentials);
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
              <span>{t.login.eyebrow}</span>
            </div>
            <h1 className={styles.logoText}>{t.login.title}</h1>
            <p className={styles.description}>{t.login.description}</p>
          </div>

          <div className={styles.cardBody}>
            {errorMsg && <div className={styles.errorMsg}>{errorMsg}</div>}

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="login-account" className={styles.label}>
                  {t.login.accountLabel}
                </label>
                <input
                  id="login-account"
                  type="text"
                  placeholder={t.login.accountPlaceholder}
                  value={account}
                  onChange={(e) => {
                    setAccount(e.target.value);
                    setErrorMsg('');
                  }}
                  className={styles.input}
                  autoFocus
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="login-password" className={styles.label}>
                  {t.login.passwordLabel}
                </label>
                <input
                  id="login-password"
                  type="password"
                  placeholder={t.login.passwordPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg('');
                  }}
                  className={styles.input}
                  required
                />
              </div>

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? <span className={styles.spinner} /> : t.login.submitBtn}
              </button>
            </form>

            <div className={styles.joinBanner}>
              <p className={styles.footer}>
                {t.login.noAccount}
                <button
                  type="button"
                  className={styles.registerLink}
                  onClick={() =>
                    router.push(
                      `/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`
                    )
                  }
                >
                  {t.login.registerNow}
                </button>
              </p>
            </div>

            <button
              type="button"
              className={styles.backBtn}
              onClick={() => router.push('/')}
            >
              {t.login.backBtn}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function LoginLoadingFallback() {
  const { t } = useI18n();
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <div className={styles.card}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>{t.login.loading}</div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoadingFallback />}>
      <LoginContent />
    </Suspense>
  );
}
