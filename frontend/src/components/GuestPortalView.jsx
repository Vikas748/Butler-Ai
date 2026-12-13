import { useState } from 'react';
import { ArrowLeft, BedDouble, CheckCircle2, Send } from 'lucide-react';
import { api } from '../api/client';
import ThemeToggle from './ThemeToggle';

const QUICK_EXAMPLES = [
  'Can I have extra towels, and please skip cleaning today.',
  'Please send two extra pillows and drinking water.',
  'The bathroom tap is leaking a bit.'
];

export default function GuestPortalView({ rooms, onRequestSubmitted, onBackToBoard }) {
  const [roomNumber, setRoomNumber] = useState('101');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    setError('');
    setSubmitted(false);
    try {
      await api.submitGuestRequest({
        message: message.trim(),
        roomNumber: roomNumber || undefined
      });
      setMessage('');
      setSubmitted(true);
      await onRequestSubmitted();
    } catch (err) {
      setError(err.message || 'Could not send your request. Please call the front desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between p-4 sm:p-6">
      <div className="mx-auto w-full max-w-md pt-4 sm:pt-10">
        <div className="mb-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToBoard}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Housekeeping Board
          </button>
          <ThemeToggle />
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--brand-text)]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Butler Grand Hotel
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">In-Room Housekeeping Request</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Your Room Number
              </label>
              <select
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
              >
                <option value="">Not selected (mention in message)</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.roomNumber}>
                    Room {room.roomNumber}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                How can housekeeping help?
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Can I have extra towels, and please skip cleaning today."
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setMessage(example)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    {example.length > 36 ? `${example.slice(0, 36)}...` : example}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  borderColor: 'var(--danger-border)'
                }}
                className="rounded-xl border px-3.5 py-2.5 text-xs"
              >
                {error}
              </div>
            )}

            {submitted && (
              <div
                style={{
                  backgroundColor: 'var(--ready-bg)',
                  color: 'var(--ready-text)',
                  borderColor: 'var(--ready-ring)'
                }}
                className="flex items-start gap-2.5 rounded-xl border p-3.5 text-xs"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Request received</p>
                  <p className="mt-0.5 opacity-90">
                    Our housekeeping team has received your message and will take care of it shortly.
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={!message.trim() || submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Sending...' : 'Send Request'}
            </button>
          </form>
        </div>
      </div>

      <p className="mt-8 text-center text-[11px] text-[var(--text-muted)]">
        Butler Housekeeping · Guest QR Portal
      </p>
    </div>
  );
}
