import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, MessageSquarePlus, RefreshCw } from 'lucide-react';
import { api } from './api/client';
import RoomCard from './components/RoomCard';
import RoomModal from './components/RoomModal';
import GuestRequestModal from './components/GuestRequestModal';

const STATUS_COLUMNS = [
  { key: 'occupied', label: 'Occupied', dot: 'bg-sky-500' },
  { key: 'dirty', label: 'Dirty', dot: 'bg-amber-500' },
  { key: 'ready', label: 'Ready', dot: 'bg-emerald-500' }
];

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [grouped, setGrouped] = useState({ occupied: [], dirty: [], ready: [] });
  const [reviewRequests, setReviewRequests] = useState([]);
  const [mobileTab, setMobileTab] = useState('dirty');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [requestModal, setRequestModal] = useState({ open: false, tab: 'submit' });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadBoard = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [boardData, reviewData] = await Promise.all([
        api.getRooms(),
        api.getRequests('needs_review')
      ]);
      setRooms(boardData.rooms);
      setGrouped(boardData.grouped);
      setReviewRequests(reviewData);
    } catch (err) {
      setError(err.message || 'Failed to load housekeeping board');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const handleRoomUpdated = async (roomId) => {
    const [freshRoom] = await Promise.all([
      api.getRoom(roomId),
      loadBoard({ silent: true })
    ]);
    setSelectedRoom(freshRoom);
  };

  const openRoomDetails = async (room) => {
    setSelectedRoom(room);
    try {
      const detailed = await api.getRoom(room.id);
      setSelectedRoom(detailed);
    } catch {
      // Keep card summary visible if refresh fails
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              Housekeeping Board
            </h1>
            <p className="text-xs text-slate-500">
              {grouped.dirty.length} dirty · {grouped.occupied.length} occupied · {grouped.ready.length} ready
            </p>
          </div>

          <div className="flex items-center gap-2">
            {reviewRequests.length > 0 && (
              <button
                type="button"
                onClick={() => setRequestModal({ open: true, tab: 'review' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                {reviewRequests.length} to review
              </button>
            )}

            <button
              type="button"
              onClick={() => setRequestModal({ open: true, tab: 'submit' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Guest Request</span>
            </button>

            <button
              type="button"
              onClick={() => loadBoard({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh board"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile Status Tabs */}
        <div className="mx-auto max-w-6xl px-4 pb-3 md:hidden">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {STATUS_COLUMNS.map((col) => {
              const active = mobileTab === col.key;
              const count = grouped[col.key]?.length || 0;
              return (
                <button
                  key={col.key}
                  type="button"
                  onClick={() => setMobileTab(col.key)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                  <span>{col.label}</span>
                  <span className="text-slate-400">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadBoard()}
              className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-100"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((col) => (
              <div key={col} className="space-y-3 rounded-2xl bg-slate-100/80 p-3.5">
                <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-24 animate-pulse rounded-xl bg-white" />
                <div className="h-24 animate-pulse rounded-xl bg-white" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {STATUS_COLUMNS.map((col) => {
              const columnRooms = grouped[col.key] || [];
              const visibleOnMobile = mobileTab === col.key ? 'block' : 'hidden md:block';

              return (
                <section
                  key={col.key}
                  className={`${visibleOnMobile} rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3.5`}
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                      <h2 className="text-sm font-semibold text-slate-800">{col.label}</h2>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
                      {columnRooms.length}
                    </span>
                  </div>

                  {columnRooms.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center text-xs text-slate-500">
                      No {col.label.toLowerCase()} rooms right now.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {columnRooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          onSelect={openRoomDetails}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      <RoomModal
        room={selectedRoom}
        open={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
        onRoomUpdated={handleRoomUpdated}
      />

      <GuestRequestModal
        open={requestModal.open}
        initialTab={requestModal.tab}
        rooms={rooms}
        reviewRequests={reviewRequests}
        onClose={() => setRequestModal((prev) => ({ ...prev, open: false }))}
        onDataChanged={() => loadBoard({ silent: true })}
      />
    </div>
  );
}
