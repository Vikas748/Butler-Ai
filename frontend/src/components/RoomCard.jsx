import {
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  LogOut,
  StickyNote,
  User
} from 'lucide-react';

const STATUS_STYLE = {
  occupied: {
    pillStyle: {
      backgroundColor: 'var(--occupied-bg)',
      color: 'var(--occupied-text)',
      boxShadow: 'inset 0 0 0 1px var(--occupied-ring)'
    },
    accent: 'border-t-[3px] border-t-sky-500'
  },
  dirty: {
    pillStyle: {
      backgroundColor: 'var(--dirty-bg)',
      color: 'var(--dirty-text)',
      boxShadow: 'inset 0 0 0 1px var(--dirty-ring)'
    },
    accent: 'border-t-[3px] border-t-amber-500'
  },
  ready: {
    pillStyle: {
      backgroundColor: 'var(--ready-bg)',
      color: 'var(--ready-text)',
      boxShadow: 'inset 0 0 0 1px var(--ready-ring)'
    },
    accent: 'border-t-[3px] border-t-emerald-500'
  }
};

const CLEANER_COLORS = {
  Meera: 'bg-violet-500/15 text-violet-600',
  Rohan: 'bg-sky-500/15 text-sky-600',
  Manoj: 'bg-emerald-500/15 text-emerald-600'
};

export default function RoomCard({ room, onSelect, onQuickAction, busyRoomId }) {
  const pendingTasks = (room.tasks || []).filter((t) => t.status === 'pending');
  const style = STATUS_STYLE[room.status] || {
    pillStyle: {},
    accent: 'border-t-[3px] border-t-slate-400'
  };
  const isBusy = busyRoomId === room.id;

  const initials = room.assignedCleaner
    ? room.assignedCleaner.slice(0, 2).toUpperCase()
    : null;
  const avatarColor = CLEANER_COLORS[room.assignedCleaner] || 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]';

  const handleQuickClick = (e, action) => {
    e.stopPropagation();
    onQuickAction(room.id, action);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(room)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(room);
        }
      }}
      className={`group relative cursor-pointer rounded-2xl border border-[var(--border-subtle)] ${style.accent} bg-[var(--bg-surface)] p-4 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-[var(--brand)]`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              Room {room.roomNumber}
            </span>
            {room.arrivingToday && (
              <span
                style={{
                  backgroundColor: 'var(--dirty-bg)',
                  color: 'var(--dirty-text)'
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              >
                <Clock className="h-3 w-3" />
                Arriving today
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
            Floor {room.floor} · {room.type}
          </p>
        </div>

        <span
          style={style.pillStyle}
          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize"
        >
          {room.status}
        </span>
      </div>

      {/* Guest + Cleaner */}
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          {room.guestName ? (
            <span className="inline-flex items-center gap-1.5 truncate font-medium text-[var(--text-primary)]">
              <User className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <span className="truncate">{room.guestName}</span>
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">Vacant</span>
          )}
        </div>

        {room.assignedCleaner ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] py-0.5 pl-1 pr-2.5 text-xs font-medium text-[var(--text-primary)]">
            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${avatarColor}`}
            >
              {initials}
            </span>
            {room.assignedCleaner}
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-dashed border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
            Unassigned
          </span>
        )}
      </div>

      {/* Single-line task & note summary */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          {pendingTasks.length > 0 ? (
            <span className="truncate font-medium text-[var(--text-primary)]">
              {pendingTasks.length === 1
                ? pendingTasks[0].title
                : `${pendingTasks.length} pending tasks`}
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">No pending tasks</span>
          )}
        </span>

        {room.notes && (
          <span
            title={room.notes}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
          >
            <StickyNote className="h-3 w-3 text-[var(--text-muted)]" />
            Note
          </span>
        )}
      </div>

      {/* Quick Action Footer */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
        {room.status === 'occupied' ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={(e) => handleQuickClick(e, 'checkout')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--btn-dark-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--btn-dark-text)] transition hover:bg-[var(--btn-dark-hover)] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isBusy ? 'Updating...' : 'Check Out'}
          </button>
        ) : room.status === 'dirty' ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={(e) => handleQuickClick(e, 'cleaned')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-2.5 py-1.5 text-xs font-semibold text-[var(--brand-text)] transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isBusy ? 'Updating...' : 'Mark Cleaned'}
          </button>
        ) : (
          <span style={{ color: 'var(--ready-text)' }} className="text-[11px] font-semibold">
            Ready for check-in
          </span>
        )}

        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--text-muted)] transition group-hover:text-[var(--text-primary)]">
          Details
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}
