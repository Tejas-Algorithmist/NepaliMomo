import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-hero">
          <div className="auth-brand" aria-label="Nepali Momo brand">
            <div className="brand-mark auth-brand-mark" aria-hidden="true">
              <span>M</span>
            </div>
            <div>
              <p className="auth-brand-name">Nepali Momo</p>
              <p className="auth-brand-tag">Fresh bites, fast service</p>
            </div>
          </div>

          <div className="auth-hero-copy">
            <div className="auth-badge">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome back
            </div>
            <h1>Hot momos, just a tap away.</h1>
            <p>
              Order, track, and enjoy your favorite Nepali momo favourites from the comfort of your phone.
            </p>
          </div>

          <div className="auth-hero-points">
            <div>
              <strong>Quick</strong>
              <span>OTP in under a minute</span>
            </div>
            <div>
              <strong>Secure</strong>
              <span>Only your mobile number is required</span>
            </div>
          </div>
        </div>

        <div className="auth-panel">
          <div className="auth-panel-header">
            <p className="auth-panel-kicker">Authentication</p>
            <h2>{title}</h2>
            {subtitle ? <p className="auth-panel-subtitle">{subtitle}</p> : null}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
