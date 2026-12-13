import { CheckCircle2, Clock, LogOut } from 'lucide-react';

const STATUS_BADGE = {
  occupied: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
  dirty: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
  ready: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
};

export default function RoomsTableView({ rooms, onSelectRoom, onQuickAction, busyRoomId }) {
  if (rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
        No rooms match the current search or filter.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-[#F8F6F0] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Cleaner</th>
              <th className="px-4 py-3">Tasks</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rooms.map((room) => {
              const pendingCount = (room.tasks || []).filter((t) => t.status === 'pending').length;
              const isBusy = busyRoomId === room.id;

              return (
                <tr
                  key={room.id}
                  onClick={() => onSelectRoom(room)}
                  className="cursor-pointer transition hover:bg-stone-50/80"
                >
                  <td className="px-4 py-3 font-semibold text-stone-900">
                    <div className="flex items-center gap-2">
                      <span>Room {room.roomNumber}</span>
                      {room.arrivingToday && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          <Clock className="h-3 w-3" />
                          Today
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    Fl {room.floor} · {room.type}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-700">
                    {room.guestName || <span className="text-stone-400">Vacant</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-700">
                    {room.assignedCleaner || <span className="text-stone-400">Unassigned</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    {pendingCount > 0 ? `${pendingCount} open` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[room.status] || 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {room.status}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {room.status === 'occupied' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onQuickAction(room.id, 'checkout')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#161513] px-2.5 py-1 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50"
                      >
                        <LogOut className="h-3 w-3" />
                        Check Out
                      </button>
                    ) : room.status === 'dirty' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onQuickAction(room.id, 'cleaned')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B18E42] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#9C7B34] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Cleaned
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectRoom(room)}
                        className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-50"
                      >
                        Details
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
