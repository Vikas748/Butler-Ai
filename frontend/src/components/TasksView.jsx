import { CheckCircle2, ClipboardList } from 'lucide-react';

const TYPE_STYLES = {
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

export default function TasksView({ rooms, onCompleteTask, busyTaskId, onSelectRoom }) {
  const allTasks = [];
  for (const room of rooms) {
    for (const task of room.tasks || []) {
      allTasks.push({ ...task, room });
    }
  }

  allTasks.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
    return Number(b.room.arrivingToday) - Number(a.room.arrivingToday);
  });

  if (allTasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
        <ClipboardList className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
        No tasks yet.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {allTasks.map((task) => {
        const isPending = task.status === 'pending';
        const isBusy = busyTaskId === task.id;

        return (
          <div
            key={task.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs ${
              !isPending ? 'opacity-65' : ''
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectRoom(task.room)}
                  className="text-xs font-bold text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:decoration-[var(--brand)]"
                >
                  Room {task.room.roomNumber}
                </button>
                <span
                  style={TYPE_STYLES[task.taskType] || {}}
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize"
                >
                  {task.taskType.replace('_', ' ')}
                </span>
                {task.assignedTo && (
                  <span className="text-xs text-[var(--text-secondary)]">· {task.assignedTo}</span>
                )}
              </div>
              <p
                className={`text-sm font-medium ${
                  !isPending ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {task.title}
              </p>
            </div>

            {isPending ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onCompleteTask(task.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isBusy ? 'Completing...' : 'Mark Done'}
              </button>
            ) : (
              <span style={{ color: 'var(--ready-text)' }} className="inline-flex items-center gap-1 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Completed
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
