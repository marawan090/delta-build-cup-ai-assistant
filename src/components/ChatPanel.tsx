import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { McpToolSource } from '@tensorpass/aiconnect';
import { useAiChat } from '@tensorpass/aiconnect-react';
import type { Strings } from '../i18n.js';
import { SYSTEM_PROMPT } from '../systemPrompt.js';

interface Props {
  t: Strings;
  configured: boolean;
  tools: McpToolSource;
}

/**
 * Streaming chat on the visitor's own AI account via useAiChat. Tool calls
 * go to this app's MCP server through McpToolSource (built once in App).
 * Nothing is simulated: without a site key, or before the visitor connects,
 * sending is disabled with an explanation.
 */
export function ChatPanel({ t, configured, tools }: Props) {
  const chat = useAiChat({ system: SYSTEM_PROMPT, tools });
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const canSend = configured && chat.answering && !chat.busy;
  const placeholder = !configured
    ? t.chatPlaceholderSetup
    : chat.answering
      ? t.chatPlaceholder
      : t.chatPlaceholderConnect;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question || !canSend) return;
    setDraft('');
    void chat.send(question);
  };

  const askSuggestion = (question: string) => {
    if (!canSend) return;
    void chat.send(question);
  };

  return (
    <section className="card chat" aria-label={t.chatTitle}>
      <div className="chat-head">
        <h2>{t.chatTitle}</h2>
        {chat.turns.length > 0 ? (
          <button type="button" className="btn btn-ghost btn-small" onClick={chat.reset}>
            {t.resetChat}
          </button>
        ) : null}
      </div>

      <div className="suggestions">
        <span className="suggestions-label" id="suggestions-label">
          {t.suggestedTitle}
        </span>
        <div className="chips" role="group" aria-labelledby="suggestions-label">
          {t.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              disabled={!canSend}
              onClick={() => askSuggestion(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* role=log + aria-live announces streamed answers to screen readers. */}
      <div className="turns" role="log" aria-live="polite" aria-label={t.chatTitle}>
        {chat.turns.length === 0 ? <p className="chat-empty">{t.chatEmpty}</p> : null}
        {chat.turns.map((turn, i) => (
          <div key={i} className="turn">
            <div className="bubble bubble-user">
              <span className="bubble-who">{t.you}</span>
              <p>{turn.question}</p>
            </div>
            {turn.tools.length > 0 ? (
              <ul className="tool-activity">
                {turn.tools.map((activity, j) => (
                  <li key={j}>
                    {t.toolUsed}: <code>{activity.call.name}</code>
                    {activity.result === null ? '…' : ''}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="bubble bubble-assistant">
              <span className="bubble-who">{t.assistant}</span>
              <p>{turn.answer || (chat.busy && i === chat.turns.length - 1 ? t.busy : '')}</p>
            </div>
          </div>
        ))}
        {chat.error ? (
          <p className="chat-error" role="alert">
            {t.chatError} <span className="chat-error-detail">({chat.error})</span>
          </p>
        ) : null}
      </div>

      <form className="composer" onSubmit={submit}>
        <label className="visually-hidden" htmlFor="chat-input">
          {t.chatTitle}
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit(e);
            }
          }}
          placeholder={placeholder}
          disabled={!configured || !chat.answering}
          rows={2}
          maxLength={2000}
        />
        {chat.busy ? (
          <button type="button" className="btn btn-ghost" onClick={chat.stop}>
            {t.stop}
          </button>
        ) : (
          <button type="submit" className="btn btn-primary" disabled={!canSend || draft.trim() === ''}>
            {t.send}
          </button>
        )}
      </form>
    </section>
  );
}
