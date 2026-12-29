import { useState } from 'react';
import { useAiConnect } from '@tensorpass/aiconnect-react';
import type { Strings } from '../i18n.js';

interface Props {
  t: Strings;
  configured: boolean;
}

/**
 * Wallet connection UI driven by the real AI Connect state machine
 * (checking / noWallet / disconnected / connecting / signingIn / connected /
 * error). When no site key is configured, the button explains the setup
 * instead of pretending to connect.
 */
export function WalletBar({ t, configured }: Props) {
  const { state, client, openPicker } = useAiConnect();
  const [showSetup, setShowSetup] = useState(false);

  const statusText = !configured
    ? t.setupTitle
    : state.status === 'checking'
      ? t.walletChecking
      : state.status === 'noWallet'
        ? t.walletNoWallet
        : state.status === 'disconnected'
          ? t.walletDisconnected
          : state.status === 'connecting'
            ? t.walletConnecting
            : state.status === 'signingIn'
              ? t.walletSigningIn
              : state.status === 'connected'
                ? `${t.walletConnected} — ${t.providerLabel}: ${state.providerName}${
                    state.model ? ` · ${t.modelLabel}: ${state.model}` : ''
                  }`
                : `${t.walletError}: ${state.message}`;

  return (
    <section className="card wallet" aria-label={t.walletTitle}>
      <div className="wallet-row">
        <span
          className={`status-dot status-${configured ? state.status : 'setup'}`}
          aria-hidden="true"
        />
        <p className="wallet-status" role="status">
          {statusText}
        </p>
        {configured && state.status === 'connected' ? (
          <button type="button" className="btn btn-ghost" onClick={() => void client.disconnect()}>
            {t.disconnect}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (configured ? openPicker() : setShowSetup((v) => !v))}
            aria-expanded={!configured ? showSetup : undefined}
          >
            {configured ? t.connect : t.setupButton}
          </button>
        )}
      </div>
      {!configured && showSetup ? (
        <div className="setup-box" role="note">
          <strong>{t.setupTitle}.</strong> {t.setupBody}
        </div>
      ) : null}
    </section>
  );
}
