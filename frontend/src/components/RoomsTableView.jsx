import { CheckCircle2, Clock, LogOut } from 'lucide-react';

const STATUS_STYLE = {
  occupied: {
    backgroundColor: 'var(--occupied-bg)',
    color: 'var(--occupied-text)',
    boxShadow: 'inset 0 0 0 1px var(--occupied-ring)'
  },
  dirty: {
    backgroundColor: 'var(--dirty-bg)',
    color: 'var(--dirty-text)',
    boxShadow: 'inset 0 0 0 1px var(--dirty-ring)'
  },
  ready: {
    backgroundColor: 'var(--ready-bg)',
    color: 'var(--ready-text)',
    boxShadow: 'inset 0 0 0 1px var(--ready-ring)'
  }
};

export default function RoomsTableView({ rooms, onSelectRoom, onQuickAction, busyRoomId }) {
  if (rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
        No rooms match the current search or filter.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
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
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {rooms.map((room) => {
              const pendingCount = (room.tasks || []).filter((t) => t.status === 'pending').length;
              const isBusy = busyRoomId === room.id;

              return (
                <tr
                  key={room.id}
                  onClick={() => onSelectRoom(room)}
                  className="cursor-pointer transition hover:bg-[var(--bg-subtle)]/60"
                >
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    <div className="flex items-center gap-2">
                      <span>Room {room.roomNumber}</span>
                      {room.arrivingToday && (
                        <span
                          style={{
                            backgroundColor: 'var(--dirty-bg)',
                            color: 'var(--dirty-text)'
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        >
                          <Clock className="h-3 w-3" />
                          Today
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    Fl {room.floor} · {room.type}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-primary)]">
                    {room.guestName || <span className="text-[var(--text-muted)]">Vacant</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-primary)]">
                    {room.assignedCleaner || <span className="text-[var(--text-muted)]">Unassigned</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {pendingCount > 0 ? `${pendingCount} open` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      style={STATUS_STYLE[room.status] || {}}
                      className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                    >
                      {room.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    {room.status === 'occupied' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onQuickAction(room.id, 'checkout')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--btn-dark-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--btn-dark-text)] hover:bg-[var(--btn-dark-hover)] disabled:opacity-50"
                      >
                        <LogOut className="h-3 w-3" />
                        Check Out
                      </button>
                    ) : room.status === 'dirty' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onQuickAction(room.id, 'cleaned')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-text)] hover:bg-[var(--brand-hover)] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Cleaned
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectRoom(room)}
                        className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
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
