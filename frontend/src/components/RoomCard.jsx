import { Clock, ClipboardList, User, Sparkles } from 'lucide-react';

const STATUS_BADGES = {
  occupied: 'bg-sky-50 text-sky-700 border-sky-200',
  dirty: 'bg-amber-50 text-amber-800 border-amber-200',
  ready: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export default function RoomCard({ room, onSelect }) {
  const pendingTasks = (room.tasks || []).filter((t) => t.status === 'pending');

  return (
    <button
      type="button"
      onClick={() => onSelect(room)}
      className="w-full text-left rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-slate-900"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              Room {room.roomNumber}
            </span>
            {room.arrivingToday && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                <Clock className="h-3 w-3" />
                Arriving today
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Floor {room.floor} · {room.type}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
            STATUS_BADGES[room.status] || 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {room.status}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {room.guestName && (
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
            <User className="h-3.5 w-3.5 text-slate-400" />
            {room.guestName}
          </span>
        )}

        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-slate-400" />
          {room.assignedCleaner ? `Cleaner: ${room.assignedCleaner}` : 'Unassigned'}
        </span>

        {pendingTasks.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            <ClipboardList className="h-3.5 w-3.5 text-slate-500" />
            {pendingTasks.length} {pendingTasks.length === 1 ? 'task' : 'tasks'}
          </span>
        )}
      </div>

      {room.notes && (
        <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
          {room.notes}
        </p>
      )}
    </button>
  );
}
