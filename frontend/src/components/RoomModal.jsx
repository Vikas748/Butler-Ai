import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, LogIn, LogOut, Plus, User } from 'lucide-react';
import ModalDialog from './ModalDialog';
import { api } from '../api/client';

const CLEANER_PRESETS = [
  { name: 'Meera', badge: 'bg-violet-500/20 text-violet-500' },
  { name: 'Rohan', badge: 'bg-sky-500/20 text-sky-500' },
  { name: 'Manoj', badge: 'bg-emerald-500/20 text-emerald-500' }
];

const TASK_TYPE_STYLE = {
  cleaning: {
    backgroundColor: 'var(--dirty-bg)',
    color: 'var(--dirty-text)',
    boxShadow: 'inset 0 0 0 1px var(--dirty-ring)'
  },
  guest_request: {
    backgroundColor: 'var(--occupied-bg)',
    color: 'var(--occupied-text)',
    boxShadow: 'inset 0 0 0 1px var(--occupied-ring)'
  },
  maintenance: {
    backgroundColor: 'var(--danger-bg)',
    color: 'var(--danger-text)',
    boxShadow: 'inset 0 0 0 1px var(--danger-border)'
  }
};

export default function RoomModal({ room, open, onClose, onRoomUpdated }) {
  const [customCleaner, setCustomCleaner] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [guestNameInput, setGuestNameInput] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setCustomCleaner(room?.assignedCleaner || '');
    setNotesInput(room?.notes || '');
    setGuestNameInput('');
    setNewTaskTitle('');
  }, [room]);

  if (!room) {
    return null;
  }

  const runAction = async (label, fn) => {
    setBusyAction(label);
    setError('');
    try {
      await fn();
      await onRoomUpdated(room.id);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusyAction('');
    }
  };

  const handleAssign = (cleanerName) => {
    runAction('assign', () => api.assignCleaner(room.id, cleanerName));
  };

  const handleCustomAssign = (e) => {
    e.preventDefault();
    handleAssign(customCleaner.trim() || null);
  };

  const handleCheckin = (e) => {
    e.preventDefault();
    if (!guestNameInput.trim()) return;
    runAction('checkin', async () => {
      await api.checkinRoom(room.id, guestNameInput.trim());
      setGuestNameInput('');
    });
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    runAction('notes', () => api.updateRoomNotes(room.id, notesInput.trim() || null));
  };

  const handleClearNotes = () => {
    setNotesInput('');
    runAction('notes', () => api.updateRoomNotes(room.id, null));
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    runAction('add-task', async () => {
      await api.createTask({
        roomId: room.id,
        title: newTaskTitle.trim(),
        taskType: 'guest_request'
      });
      setNewTaskTitle('');
    });
  };

  const pendingTasks = (room.tasks || []).filter((t) => t.status === 'pending');
  const completedTasks = (room.tasks || []).filter((t) => t.status === 'completed');

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      titleId="room-modal-title"
      title={`Room ${room.roomNumber}`}
      subtitle={`Floor ${room.floor} · ${room.type} · ${room.status.toUpperCase()}`}
    >
      <div className="space-y-5">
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

        {/* Guest & Priority summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-sm">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <User className="h-4 w-4 text-[var(--text-muted)]" />
            <span className="font-medium">{room.guestName ? room.guestName : 'Vacant'}</span>
          </div>
          {room.arrivingToday && (
            <span
              style={{
                backgroundColor: 'var(--dirty-bg)',
                color: 'var(--dirty-text)'
              }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            >
              <Clock className="h-3 w-3" />
              Arriving today
            </span>
          )}
        </div>

        {/* Primary 1-tap Status Actions */}
        {(room.status === 'occupied' || room.status === 'dirty' || room.status === 'ready') && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {room.status === 'occupied' && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('checkout', () => api.checkoutRoom(room.id))}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--btn-dark-bg)] px-4 py-3 text-sm font-semibold text-[var(--btn-dark-text)] transition hover:bg-[var(--btn-dark-hover)] disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {busyAction === 'checkout' ? 'Checking out...' : 'Check Guest Out'}
              </button>
            )}

            {room.status === 'dirty' && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('cleaned', () => api.markRoomCleaned(room.id))}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {busyAction === 'cleaned' ? 'Updating...' : 'Mark Room Cleaned'}
              </button>
            )}

            {room.status === 'ready' && (
              <form onSubmit={handleCheckin} className="flex flex-1 gap-2">
                <input
                  type="text"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  placeholder="Enter guest name to check in..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!guestNameInput.trim() || Boolean(busyAction)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4" />
                  {busyAction === 'checkin' ? 'Checking in...' : 'Check In'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Assign Cleaner */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Assigned Cleaner
            </h3>
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {room.assignedCleaner || 'Unassigned'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CLEANER_PRESETS.map(({ name, badge }) => {
              const active = room.assignedCleaner === name;
              return (
                <button
                  key={name}
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => handleAssign(name)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-text)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      active ? 'bg-black/15 text-current' : badge
                    }`}
                  >
                    {name.slice(0, 2).toUpperCase()}
                  </span>
                  {name}
                </button>
              );
            })}
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => handleAssign(null)}
              className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)]"
            >
              Unassign
            </button>
          </div>

          <form onSubmit={handleCustomAssign} className="flex gap-2">
            <input
              type="text"
              value={customCleaner}
              onChange={(e) => setCustomCleaner(e.target.value)}
              placeholder="Or type cleaner name..."
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={Boolean(busyAction)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-50"
            >
              Save
            </button>
          </form>
        </section>

        {/* Room Notes (Editable by staff, also auto-updated by guest requests) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Room Notes
            </h3>
            {room.notes && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={handleClearNotes}
                className="text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                Clear
              </button>
            )}
          </div>
          <form onSubmit={handleSaveNotes} className="space-y-2">
            <textarea
              rows={2}
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="Add room note (e.g. Skip cleaning today, VIP arrival, allergy note)..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={Boolean(busyAction) || notesInput.trim() === (room.notes || '')}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-50"
              >
                {busyAction === 'notes' ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </form>
        </section>

        {/* Tasks */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Tasks ({pendingTasks.length} pending)
          </h3>

          {pendingTasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border-strong)] p-4 text-center text-sm text-[var(--text-secondary)]">
              No pending tasks for this room.
            </p>
          ) : (
            <ul className="space-y-2">
              {pendingTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{task.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        style={TASK_TYPE_STYLE[task.taskType] || {}}
                        className="rounded-md px-1.5 py-0.5 text-[11px] font-medium capitalize"
                      >
                        {task.taskType.replace('_', ' ')}
                      </span>
                      {task.assignedTo && (
                        <span className="text-[var(--text-secondary)]">Assigned: {task.assignedTo}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => runAction(`task-${task.id}`, () => api.completeTask(task.id))}
                    style={{
                      backgroundColor: 'var(--ready-bg)',
                      color: 'var(--ready-text)',
                      boxShadow: 'inset 0 0 0 1px var(--ready-ring)'
                    }}
                    className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition hover:opacity-85 disabled:opacity-50"
                  >
                    {busyAction === `task-${task.id}` ? 'Saving...' : 'Done'}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add task (e.g. Replace bath mat)"
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newTaskTitle.trim() || Boolean(busyAction)}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--brand)] px-3.5 py-2 text-sm font-semibold text-[var(--brand-text)] hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {completedTasks.length > 0 && (
            <details className="text-xs text-[var(--text-secondary)]">
              <summary className="cursor-pointer py-1 font-medium">
                Completed tasks ({completedTasks.length})
              </summary>
              <ul className="mt-2 space-y-1.5 pl-1">
                {completedTasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-2 line-through">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>{task.title}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>
    </ModalDialog>
  );
}
