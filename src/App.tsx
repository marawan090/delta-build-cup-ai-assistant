import { useEffect, useState } from 'react';
import { AiConnect, McpToolSource } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { ChatPanel } from './components/ChatPanel.js';
import { EventInfo } from './components/EventInfo.js';
import { WalletBar } from './components/WalletBar.js';
import { MCP_URL, SITE_KEY, isConfigured } from './config.js';
import { dirFor, strings } from './i18n.js';
import type { Lang } from './i18n.js';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const t = strings[lang];

  // One AI Connect client and one MCP tool source per page load, built once
  // outside render cycles (lazy initial state), as the SDK examples do.
  // signInCallback points at the static callback page (src/callback.ts).
  const [client] = useState(
    () =>
      new AiConnect({
        ...(SITE_KEY ? { siteKey: SITE_KEY } : {}),
        signInCallback: '/callback.html',
      }),
  );
  const [tools] = useState(() => new McpToolSource(MCP_URL, 'Delta Build Cup Assistant'));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirFor(lang);
    document.title = t.appTitle;
  }, [lang, t.appTitle]);

  return (
    <AiConnectProvider client={client} locale={lang}>
      <div className="page">
        <header className="hero">
          <div className="hero-top">
            <p className="eyebrow">{t.tagline}</p>
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              aria-label={t.languageToggleLabel}
              lang={lang === 'en' ? 'ar' : 'en'}
            >
              {t.languageToggle}
            </button>
          </div>
          <h1>DELTA BUILD CUP</h1>
          <p className="slogan">{t.slogan}</p>
          <p className="intro">{t.intro}</p>
        </header>

        <main className="layout">
          <div className="column">
            <WalletBar t={t} configured={isConfigured} />
            <ChatPanel t={t} configured={isConfigured} tools={tools} />
          </div>
          <EventInfo t={t} lang={lang} />
        </main>

        <footer className="footer">
          <p>{t.footerNote}</p>
          <p>{t.dataNote}</p>
        </footer>
      </div>
    </AiConnectProvider>
  );
}
