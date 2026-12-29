// Deployment configuration from Vite env vars (see .env.example).
// The site key is a PUBLIC TensorPass key for this domain — never a secret,
// and never faked: when it is absent the UI shows an honest setup state and
// chat stays disabled.

export const SITE_KEY: string | undefined =
  import.meta.env.VITE_AICONNECT_SITE_KEY?.trim() || undefined;

export const MCP_URL: string = import.meta.env.VITE_MCP_URL?.trim() || '/api/mcp';

export const isConfigured = SITE_KEY !== undefined;
