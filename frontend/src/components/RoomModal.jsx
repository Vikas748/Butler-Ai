import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, LogOut, Plus, User } from 'lucide-react';
import ModalDialog from './ModalDialog';
import { api } from '../api/client';

const CLEANER_PRESETS = [
  { name: 'Meera', badge: 'bg-violet-100 text-violet-700' },
  { name: 'Rohan', badge: 'bg-sky-100 text-sky-700' },
  { name: 'Asha', badge: 'bg-emerald-100 text-emerald-700' }
];

const TASK_TYPE_BADGE = {
  cleaning: 'bg-amber-50 text-amber-800 border-amber-200',
  guest_request: 'bg-sky-50 text-sky-700 border-sky-200',
  maintenance: 'bg-rose-50 text-rose-700 border-rose-200'
};

export default function RoomModal({ room, open, onClose, onRoomUpdated }) {
  const [customCleaner, setCustomCleaner] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setCustomCleaner(room?.assignedCleaner || '');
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
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Guest & Priority summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-stone-50 p-3.5 text-sm border border-stone-200/70">
          <div className="flex items-center gap-2 text-stone-700">
            <User className="h-4 w-4 text-stone-400" />
            <span className="font-medium">
              {room.guestName ? room.guestName : 'Vacant'}
            </span>
          </div>
          {room.arrivingToday && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
              <Clock className="h-3 w-3" />
              Arriving today
            </span>
          )}
        </div>

        {/* Primary 1-tap Status Actions */}
        {(room.status === 'occupied' || room.status === 'dirty') && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {room.status === 'occupied' && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('checkout', () => api.checkoutRoom(room.id))}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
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
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {busyAction === 'cleaned' ? 'Updating...' : 'Mark Room Cleaned'}
              </button>
            )}
          </div>
        )}

        {/* Assign Cleaner */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Assigned Cleaner
            </h3>
            <span className="text-xs font-medium text-stone-600">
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
                      ? 'border-stone-900 bg-stone-900 text-white shadow-xs'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : badge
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
              className="rounded-xl border border-stone-200 px-3 py-1.5 text-sm text-stone-600 transition hover:bg-stone-50"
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
              className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={Boolean(busyAction)}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-50"
            >
              Save
            </button>
          </form>
        </section>

        {/* Room Notes */}
        {room.notes && (
          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Room Notes
            </h3>
            <p className="whitespace-pre-line rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700">
              {room.notes}
            </p>
          </section>
        )}

        {/* Tasks */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Tasks ({pendingTasks.length} pending)
          </h3>

          {pendingTasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 p-4 text-center text-sm text-stone-500">
              No pending tasks for this room.
            </p>
          ) : (
            <ul className="space-y-2">
              {pendingTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-stone-900">{task.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[11px] font-medium capitalize ${
                          TASK_TYPE_BADGE[task.taskType] || 'bg-stone-50 text-stone-600 border-stone-200'
                        }`}
                      >
                        {task.taskType.replace('_', ' ')}
                      </span>
                      {task.assignedTo && (
                        <span className="text-stone-500">Assigned: {task.assignedTo}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => runAction(`task-${task.id}`, () => api.completeTask(task.id))}
                    className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 transition hover:bg-emerald-100 disabled:opacity-50"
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
              className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newTaskTitle.trim() || Boolean(busyAction)}
              className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {completedTasks.length > 0 && (
            <details className="text-xs text-stone-500">
              <summary className="cursor-pointer py-1 font-medium text-stone-600">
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
