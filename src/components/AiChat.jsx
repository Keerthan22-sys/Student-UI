import { useState } from "react";
import { sendChat, apiError } from "../api";

/**
 * Chat panel. Every AI chat product you have used is, underneath,
 * an array of messages in state plus one network call.
 */
export default function AiChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "model", text: "Ask me about this class. Try: how is the class performing?" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setBusy(true);

    try {
      const reply = await sendChat(next);
      setMessages((m) => [...m, { role: "model", text: reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "model", text: apiError(err, "AI is unavailable right now.") }]);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="chat-fab" onClick={() => setOpen(true)}>
        Ask AI
      </button>
    );
  }

  return (
    <section className="chat card">
      <header className="chat-head">
        <strong>Class assistant</strong>
        <button className="ghost small" onClick={() => setOpen(false)}>Close</button>
      </header>

      <div className="chat-log">
        {messages.map((m, i) => (
          <p key={i} className={`bubble ${m.role}`}>{m.text}</p>
        ))}
        {busy && <p className="bubble model muted">Thinking...</p>}
      </div>

      <form onSubmit={send} className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={busy}
        />
        <button disabled={busy || !input.trim()}>Send</button>
      </form>
    </section>
  );
}
