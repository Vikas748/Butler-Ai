import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Clock,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Sparkles
} from 'lucide-react';
import { api } from './api/client';
import RoomCard from './components/RoomCard';
import RoomModal from './components/RoomModal';
import GuestRequestModal from './components/GuestRequestModal';

const STATUS_COLUMNS = [
  { key: 'occupied', label: 'Occupied', dot: 'bg-sky-500' },
  { key: 'dirty', label: 'Dirty', dot: 'bg-amber-500' },
  { key: 'ready', label: 'Ready', dot: 'bg-emerald-500' }
];

const QUICK_FILTERS = [
  { key: 'all', label: 'All rooms' },
  { key: 'arriving', label: 'Arriving today' },
  { key: 'unassigned', label: 'Unassigned' }
];

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [reviewRequests, setReviewRequests] = useState([]);
  const [mobileTab, setMobileTab] = useState('dirty');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [requestModal, setRequestModal] = useState({ open: false, tab: 'submit' });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyRoomId, setBusyRoomId] = useState(null);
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

  const filteredGrouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = { occupied: [], dirty: [], ready: [] };

    for (const room of rooms) {
      if (quickFilter === 'arriving' && !room.arrivingToday) continue;
      if (quickFilter === 'unassigned' && room.assignedCleaner) continue;

      if (q) {
        const haystack = [
          room.roomNumber,
          room.guestName || '',
          room.assignedCleaner || '',
          room.type || ''
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) continue;
      }

      if (result[room.status]) {
        result[room.status].push(room);
      }
    }

    return result;
  }, [rooms, searchQuery, quickFilter]);

  const stats = useMemo(() => {
    let dirty = 0;
    let occupied = 0;
    let ready = 0;
    let arrivingDirty = 0;
    let pendingTasks = 0;

    for (const room of rooms) {
      if (room.status === 'dirty') {
        dirty += 1;
        if (room.arrivingToday) arrivingDirty += 1;
      } else if (room.status === 'occupied') {
        occupied += 1;
      } else if (room.status === 'ready') {
        ready += 1;
      }
      pendingTasks += (room.tasks || []).filter((t) => t.status === 'pending').length;
    }

    return { dirty, occupied, ready, arrivingDirty, pendingTasks };
  }, [rooms]);

  const handleRoomUpdated = async (roomId) => {
    const [freshRoom] = await Promise.all([
      api.getRoom(roomId),
      loadBoard({ silent: true })
    ]);
    setSelectedRoom(freshRoom);
  };

  const handleQuickAction = async (roomId, action) => {
    setBusyRoomId(roomId);
    setError('');
    try {
      if (action === 'checkout') {
        await api.checkoutRoom(roomId);
      } else if (action === 'cleaned') {
        await api.markRoomCleaned(roomId);
      }
      await loadBoard({ silent: true });
    } catch (err) {
      setError(err.message || 'Could not update room');
    } finally {
      setBusyRoomId(null);
    }
  };

  const openRoomDetails = async (room) => {
    setSelectedRoom(room);
    try {
      const detailed = await api.getRoom(room.id);
      setSelectedRoom(detailed);
    } catch {
      // Keep card summary visible if background detail fetch fails
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-stone-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-xs">
              <BedDouble className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-stone-900 sm:text-lg">
                Butler Housekeeping
              </h1>
              <p className="text-xs text-stone-500">
                {rooms.length} rooms tracked · Live floor status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {reviewRequests.length > 0 && (
              <button
                type="button"
                onClick={() => setRequestModal({ open: true, tab: 'review' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                <span>{reviewRequests.length} to review</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setRequestModal({ open: true, tab: 'submit' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-stone-800 sm:text-sm"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Guest Request</span>
            </button>

            <button
              type="button"
              onClick={() => loadBoard({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh board"
              className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadBoard()}
              className="rounded-xl border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* KPI Overview Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setMobileTab('dirty')}
            className="rounded-2xl border border-stone-200/80 bg-white p-3.5 text-left shadow-xs transition hover:border-amber-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Needs Cleaning</span>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.dirty}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-700 font-medium">
              {stats.arrivingDirty > 0
                ? `${stats.arrivingDirty} arriving today`
                : 'No urgent arrivals'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('occupied')}
            className="rounded-2xl border border-stone-200/80 bg-white p-3.5 text-left shadow-xs transition hover:border-sky-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Occupied</span>
              <BedDouble className="h-4 w-4 text-sky-500" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.occupied}
            </p>
            <p className="mt-0.5 text-[11px] text-stone-500">Guests checked in</p>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('ready')}
            className="rounded-2xl border border-stone-200/80 bg-white p-3.5 text-left shadow-xs transition hover:border-emerald-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Ready</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.ready}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700 font-medium">Clean & inspected</p>
          </button>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Open Tasks</span>
              <ClipboardList className="h-4 w-4 text-stone-500" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.pendingTasks}
            </p>
            <p className="mt-0.5 text-[11px] text-stone-500">Across all rooms</p>
          </div>
        </section>

        {/* Search & Quick Filters */}
        <section className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search room, guest, or cleaner..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_FILTERS.map((filter) => {
              const active = quickFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setQuickFilter(filter.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {filter.key === 'arriving' && <Clock className="h-3 w-3" />}
                  {filter.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Mobile Status Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-stone-200 bg-white p-1 md:hidden">
          {STATUS_COLUMNS.map((col) => {
            const active = mobileTab === col.key;
            const count = filteredGrouped[col.key]?.length || 0;
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => setMobileTab(col.key)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                <span>{col.label}</span>
                <span className={active ? 'text-stone-300' : 'text-stone-400'}>({count})</span>
              </button>
            );
          })}
        </div>

        {/* Board Columns */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((col) => (
              <div key={col} className="space-y-3 rounded-2xl border border-stone-200/70 bg-stone-100/70 p-3.5">
                <div className="h-5 w-28 animate-pulse rounded bg-stone-200" />
                <div className="h-32 animate-pulse rounded-2xl bg-white" />
                <div className="h-32 animate-pulse rounded-2xl bg-white" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3 md:items-start">
            {STATUS_COLUMNS.map((col) => {
              const columnRooms = filteredGrouped[col.key] || [];
              const visibleOnMobile = mobileTab === col.key ? 'block' : 'hidden md:block';

              return (
                <section
                  key={col.key}
                  className={`${visibleOnMobile} rounded-2xl border border-stone-200/80 bg-stone-100/70 p-3.5`}
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                      <h2 className="text-sm font-semibold text-stone-800">{col.label}</h2>
                    </div>
                    <span className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                      {columnRooms.length}
                    </span>
                  </div>

                  {columnRooms.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-4 py-10 text-center text-xs text-stone-500">
                      No matching {col.label.toLowerCase()} rooms.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {columnRooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          onSelect={openRoomDetails}
                          onQuickAction={handleQuickAction}
                          busyRoomId={busyRoomId}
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
