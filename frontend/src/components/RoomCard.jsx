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
    pill: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80',
    accent: 'border-t-[3px] border-t-sky-500'
  },
  dirty: {
    pill: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80',
    accent: 'border-t-[3px] border-t-amber-500'
  },
  ready: {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
    accent: 'border-t-[3px] border-t-emerald-500'
  }
};

const CLEANER_COLORS = {
  Meera: 'bg-violet-100 text-violet-700',
  Rohan: 'bg-sky-100 text-sky-700',
  Asha: 'bg-emerald-100 text-emerald-700'
};

export default function RoomCard({ room, onSelect, onQuickAction, busyRoomId }) {
  const pendingTasks = (room.tasks || []).filter((t) => t.status === 'pending');
  const style = STATUS_STYLE[room.status] || {
    pill: 'bg-stone-100 text-stone-700',
    accent: 'border-t-[3px] border-t-stone-300'
  };
  const isBusy = busyRoomId === room.id;

  const initials = room.assignedCleaner
    ? room.assignedCleaner.slice(0, 2).toUpperCase()
    : null;
  const avatarColor = CLEANER_COLORS[room.assignedCleaner] || 'bg-stone-200 text-stone-700';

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
      className={`group relative cursor-pointer rounded-2xl border border-stone-200/90 ${style.accent} bg-white p-4 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-stone-900`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold tracking-tight text-stone-900">
              Room {room.roomNumber}
            </span>
            {room.arrivingToday && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                <Clock className="h-3 w-3" />
                Arriving today
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-stone-500">
            Floor {room.floor} · {room.type}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${style.pill}`}
        >
          {room.status}
        </span>
      </div>

      {/* Guest + Cleaner */}
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          {room.guestName ? (
            <span className="inline-flex items-center gap-1.5 truncate font-medium text-stone-800">
              <User className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span className="truncate">{room.guestName}</span>
            </span>
          ) : (
            <span className="text-stone-400">Vacant</span>
          )}
        </div>

        {room.assignedCleaner ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-stone-100 py-0.5 pl-1 pr-2.5 text-xs font-medium text-stone-700">
            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${avatarColor}`}
            >
              {initials}
            </span>
            {room.assignedCleaner}
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-dashed border-stone-300 px-2.5 py-0.5 text-[11px] text-stone-500">
            Unassigned
          </span>
        )}
      </div>

      {/* Single-line task & note summary */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#F8F6F0] px-2.5 py-1.5 text-xs text-stone-600">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <ClipboardList className="h-3.5 w-3.5 shrink-0 text-stone-400" />
          {pendingTasks.length > 0 ? (
            <span className="truncate font-medium text-stone-700">
              {pendingTasks.length === 1
                ? pendingTasks[0].title
                : `${pendingTasks.length} pending tasks`}
            </span>
          ) : (
            <span className="text-stone-400">No pending tasks</span>
          )}
        </span>

        {room.notes && (
          <span
            title={room.notes}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-stone-600 ring-1 ring-inset ring-stone-200"
          >
            <StickyNote className="h-3 w-3 text-stone-400" />
            Note
          </span>
        )}
      </div>

      {/* Quick Action Footer */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
        {room.status === 'occupied' ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={(e) => handleQuickClick(e, 'checkout')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#161513] px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isBusy ? 'Updating...' : 'Check Out'}
          </button>
        ) : room.status === 'dirty' ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={(e) => handleQuickClick(e, 'cleaned')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B18E42] px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#9C7B34] disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isBusy ? 'Updating...' : 'Mark Cleaned'}
          </button>
        ) : (
          <span className="text-[11px] font-semibold text-emerald-700">Ready for check-in</span>
        )}

        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-stone-400 transition group-hover:text-stone-700">
          Details
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}
