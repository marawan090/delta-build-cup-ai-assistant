// Component smoke tests. The TensorPass SDK is mocked AT THE SDK BOUNDARY
// only (clearly labelled): these tests verify our UI states — setup state,
// language/dir switching, badges, suggestion chips — not wallet or AI
// behaviour, which needs a real site key + wallet login to verify live.

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.js';

const hoisted = vi.hoisted(() => ({
  configured: false,
  connectionState: { status: 'disconnected' } as Record<string, unknown>,
  answering: false,
  openPicker: vi.fn(),
  disconnect: vi.fn(),
  send: vi.fn(),
}));

vi.mock('./config.js', () => ({
  get SITE_KEY() {
    return hoisted.configured ? 'tpk_test_only_not_a_real_key' : undefined;
  },
  MCP_URL: '/api/mcp',
  get isConfigured() {
    return hoisted.configured;
  },
}));

vi.mock('@tensorpass/aiconnect', () => ({
  AiConnect: class {
    state = hoisted.connectionState;
    disconnect = hoisted.disconnect;
  },
  McpToolSource: class {},
}));

vi.mock('@tensorpass/aiconnect-react', () => ({
  AiConnectProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAiConnect: () => ({
    state: hoisted.connectionState,
    client: { disconnect: hoisted.disconnect },
    openPicker: hoisted.openPicker,
  }),
  useAiChat: () => ({
    turns: [],
    send: hoisted.send,
    stop: vi.fn(),
    reset: vi.fn(),
    busy: false,
    error: null,
    connected: hoisted.connectionState.status === 'connected',
    answering: hoisted.answering,
  }),
}));

beforeEach(() => {
  hoisted.configured = false;
  hoisted.connectionState = { status: 'disconnected' };
  hoisted.answering = false;
  vi.clearAllMocks();
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
});

describe('App (SDK mocked at boundary)', () => {
  it('shows the honest setup state and disables chat when no site key is configured', () => {
    render(<App />);
    expect(screen.getByText('Site key not configured')).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Ask the assistant' });
    expect(input).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Why is chat disabled?' }));
    expect(screen.getByText(/nothing here is simulated/)).toBeInTheDocument();
    expect(hoisted.openPicker).not.toHaveBeenCalled();
  });

  it('shows confirmed vs unconfirmed badges honestly', () => {
    render(<App />);
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Not yet confirmed').length).toBeGreaterThan(0);
    expect(screen.getByText(/15 March – 3 April 2027 \(Coming Soon — not final\)/)).toBeInTheDocument();
    expect(screen.getByText(/Alexandria, Egypt — proposed/)).toBeInTheDocument();
    expect(screen.getByText(/Not open yet \(Coming Soon\)/)).toBeInTheDocument();
  });

  it('switches to Arabic with dir=rtl and Arabic suggestions', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch language to Arabic' }));
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    expect(screen.getByRole('heading', { name: 'اسأل المساعد' })).toBeInTheDocument();
    expect(screen.getAllByText('لسه مش مؤكد').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /مين يقدر يشارك/ }),
    ).toBeInTheDocument();
    // and back
    fireEvent.click(screen.getByRole('button', { name: 'التبديل إلى اللغة الإنجليزية' }));
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('with a site key and a connected wallet, enables chat and sends suggestions', () => {
    hoisted.configured = true;
    hoisted.connectionState = {
      status: 'connected',
      providerName: 'Test Provider',
      model: 'test-model',
    };
    hoisted.answering = true;
    render(<App />);
    expect(screen.getByText(/Connected — Provider: Test Provider/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Ask the assistant' })).toBeEnabled();
    fireEvent.click(
      screen.getByRole('button', { name: 'Who can participate, and how big can my team be?' }),
    );
    expect(hoisted.send).toHaveBeenCalledWith(
      'Who can participate, and how big can my team be?',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Disconnect' }));
    expect(hoisted.disconnect).toHaveBeenCalled();
  });

  it('with a site key but no connection, the connect button opens the real picker', () => {
    hoisted.configured = true;
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Connect AI account' }));
    expect(hoisted.openPicker).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('textbox', { name: 'Ask the assistant' })).toBeDisabled();
  });
});
