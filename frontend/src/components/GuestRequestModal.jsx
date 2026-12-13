import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquarePlus, Sparkles } from 'lucide-react';
import ModalDialog from './ModalDialog';
import { api } from '../api/client';

const SAMPLE_PROMPTS = [
  {
    label: 'Extra towels & skip cleaning',
    text: 'Can I have extra towels, and please skip cleaning today.'
  },
  {
    label: 'AC noise in Room 201',
    text: 'Room 201: The air conditioner is making a rattling sound.'
  },
  {
    label: 'Unclear (no room)',
    text: 'Please send fresh pillows as soon as possible.'
  }
];

export default function GuestRequestModal({
  open,
  initialTab = 'submit',
  rooms,
  reviewRequests,
  onClose,
  onDataChanged
}) {
  const [tab, setTab] = useState(initialTab);
  const [roomNumber, setRoomNumber] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const [drafts, setDrafts] = useState({});
  const [resolvingId, setResolvingId] = useState(null);

  useEffect(() => {
    setTab(initialTab);
    setError('');
    setFeedback(null);
  }, [initialTab, open]);

  useEffect(() => {
    const nextDrafts = {};
    for (const item of reviewRequests) {
      nextDrafts[item.id] = {
        roomNumber: item.roomNumber || '',
        taskTitle: item.rawMessage,
        roomNote: ''
      };
    }
    setDrafts(nextDrafts);
  }, [reviewRequests]);

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    setError('');
    setFeedback(null);
    try {
      const result = await api.submitGuestRequest({
        message: message.trim(),
        roomNumber: roomNumber || undefined
      });
      setMessage('');
      setFeedback(result.request);
      await onDataChanged();
    } catch (err) {
      setError(err.message || 'Could not process guest request');
    } finally {
      setSubmitting(false);
    }
  };

  const updateDraft = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        [field]: value
      }
    }));
  };

  const handleResolve = async (id, action) => {
    setResolvingId(id);
    setError('');
    try {
      const draft = drafts[id] || {};
      await api.resolveGuestRequest(id, {
        action,
        roomNumber: draft.roomNumber,
        taskTitle: draft.taskTitle,
        roomNote: draft.roomNote
      });
      await onDataChanged();
    } catch (err) {
      setError(err.message || 'Could not resolve request');
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      titleId="guest-request-modal-title"
      title="Guest Requests"
      subtitle="Guest messages are turned into room tasks or notes. Anything unclear goes to staff review."
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 text-sm">
          <button
            type="button"
            onClick={() => setTab('submit')}
            className={`rounded-lg py-2 font-medium transition ${
              tab === 'submit'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            New Request
          </button>
          <button
            type="button"
            onClick={() => setTab('review')}
            className={`rounded-lg py-2 font-medium transition ${
              tab === 'review'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Needs Review ({reviewRequests.length})
          </button>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger-text)',
              borderColor: 'var(--danger-border)'
            }}
            className="rounded-xl border px-3.5 py-2.5 text-sm"
          >
            {error}
          </div>
        )}

        {tab === 'submit' ? (
          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Room (optional if mentioned in message)
              </label>
              <select
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
              >
                <option value="">Detect from message</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.roomNumber}>
                    Room {r.roomNumber} ({r.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Guest Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Room 101: Can I have extra towels, and please skip cleaning today."
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setMessage(sample.text)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!message.trim() || submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? 'Processing...' : 'Submit Guest Request'}
            </button>

            {feedback && (
              <div
                style={
                  feedback.status === 'processed'
                    ? {
                        backgroundColor: 'var(--ready-bg)',
                        color: 'var(--ready-text)',
                        borderColor: 'var(--ready-ring)'
                      }
                    : {
                        backgroundColor: 'var(--dirty-bg)',
                        color: 'var(--dirty-text)',
                        borderColor: 'var(--dirty-ring)'
                      }
                }
                className="rounded-xl border p-3.5 text-sm"
              >
                {feedback.status === 'processed' ? (
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Added to Room {feedback.roomNumber}</p>
                      <p className="mt-0.5 text-xs opacity-90">{feedback.parsedSummary}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Saved for staff review</p>
                      <p className="mt-0.5 text-xs opacity-90">{feedback.errorReason}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </form>
        ) : (
          <div className="space-y-3">
            {reviewRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--text-secondary)]">
                <MessageSquarePlus className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
                No guest requests waiting for review.
              </div>
            ) : (
              reviewRequests.map((item) => {
                const draft = drafts[item.id] || {};
                const busy = resolvingId === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: 'var(--dirty-bg)',
                      borderColor: 'var(--dirty-ring)'
                    }}
                    className="space-y-3 rounded-2xl border p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        "{item.rawMessage}"
                      </p>
                      {item.errorReason && (
                        <p style={{ color: 'var(--dirty-text)' }} className="mt-1 text-xs">
                          Reason: {item.errorReason}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        value={draft.roomNumber || ''}
                        onChange={(e) => updateDraft(item.id, 'roomNumber', e.target.value)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                      >
                        <option value="">Select room...</option>
                        {rooms.map((r) => (
                          <option key={r.id} value={r.roomNumber}>
                            Room {r.roomNumber}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={draft.taskTitle || ''}
                        onChange={(e) => updateDraft(item.id, 'taskTitle', e.target.value)}
                        placeholder="Task title (optional)"
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <input
                      type="text"
                      value={draft.roomNote || ''}
                      onChange={(e) => updateDraft(item.id, 'roomNote', e.target.value)}
                      placeholder="Room note (optional, e.g. Skip cleaning today)"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleResolve(item.id, 'approve')}
                        className="flex-1 rounded-xl bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-[var(--brand-text)] hover:bg-[var(--brand-hover)] disabled:opacity-50"
                      >
                        {busy ? 'Saving...' : 'Approve & Add'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleResolve(item.id, 'dismiss')}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
