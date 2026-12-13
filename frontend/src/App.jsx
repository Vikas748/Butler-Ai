import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BedDouble,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  LayoutGrid,
  List,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Sparkles,
  Wifi,
  WifiOff
} from 'lucide-react';
import { api } from './api/client';
import RoomCard from './components/RoomCard';
import RoomsTableView from './components/RoomsTableView';
import TasksView from './components/TasksView';
import RoomModal from './components/RoomModal';
import GuestRequestModal from './components/GuestRequestModal';
import GuestPortalView from './components/GuestPortalView';
import ThemeToggle from './components/ThemeToggle';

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

const NAV_ITEMS = [
  { key: 'board', label: 'Board', icon: LayoutGrid },
  { key: 'list', label: 'All Rooms', icon: List },
  { key: 'tasks', label: 'Tasks', icon: ClipboardList }
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedToday() {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date());
}

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [reviewRequests, setReviewRequests] = useState([]);
  const [guestMode, setGuestMode] = useState(() => window.location.hash === '#guest');
  const [activeView, setActiveView] = useState('board');
  const [mobileTab, setMobileTab] = useState('dirty');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [requestModal, setRequestModal] = useState({ open: false, tab: 'submit' });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [busyRoomId, setBusyRoomId] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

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
      setIsOnline(true);
    } catch (err) {
      setIsOnline(false);
      setError(err.message || 'Failed to load housekeeping board');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  useEffect(() => {
    const onHashChange = () => {
      setGuestMode(window.location.hash === '#guest');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openGuestPortal = () => {
    window.location.hash = '#guest';
    setGuestMode(true);
  };

  const closeGuestPortal = () => {
    if (window.location.hash === '#guest') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setGuestMode(false);
  };

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((room) => {
      if (quickFilter === 'arriving' && !room.arrivingToday) return false;
      if (quickFilter === 'unassigned' && room.assignedCleaner) return false;

      if (q) {
        const haystack = [
          room.roomNumber,
          room.guestName || '',
          room.assignedCleaner || '',
          room.type || ''
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [rooms, searchQuery, quickFilter]);

  const filteredGrouped = useMemo(() => {
    const result = { occupied: [], dirty: [], ready: [] };
    for (const room of filteredRooms) {
      if (result[room.status]) {
        result[room.status].push(room);
      }
    }
    return result;
  }, [filteredRooms]);

  const stats = useMemo(() => {
    let dirty = 0;
    let occupied = 0;
    let ready = 0;
    let arrivingToday = 0;
    let pendingTasks = 0;

    for (const room of rooms) {
      if (room.status === 'dirty') dirty += 1;
      else if (room.status === 'occupied') occupied += 1;
      else if (room.status === 'ready') ready += 1;

      if (room.arrivingToday) arrivingToday += 1;
      pendingTasks += (room.tasks || []).filter((t) => t.status === 'pending').length;
    }

    return { dirty, occupied, ready, arrivingToday, pendingTasks };
  }, [rooms]);

  const handleRoomUpdated = async (roomId) => {
    const [freshRoom] = await Promise.all([
      api.getRoom(roomId),
      loadBoard({ silent: true })
    ]);
    setSelectedRoom(freshRoom);
    showToast(`Room ${freshRoom.roomNumber} updated`);
  };

  const handleQuickAction = async (roomId, action) => {
    setBusyRoomId(roomId);
    setError('');
    try {
      if (action === 'checkout') {
        const res = await api.checkoutRoom(roomId);
        showToast(`Room ${res.room.roomNumber} checked out — cleaning task created`);
      } else if (action === 'cleaned') {
        const res = await api.markRoomCleaned(roomId);
        showToast(`Room ${res.roomNumber} marked ready`);
      }
      await loadBoard({ silent: true });
    } catch (err) {
      setError(err.message || 'Could not update room');
    } finally {
      setBusyRoomId(null);
    }
  };

  const handleCompleteTask = async (taskId) => {
    setBusyTaskId(taskId);
    setError('');
    try {
      const res = await api.completeTask(taskId);
      await loadBoard({ silent: true });
      showToast(`Task completed for Room ${res.room.roomNumber}`);
    } catch (err) {
      setError(err.message || 'Could not complete task');
    } finally {
      setBusyTaskId(null);
    }
  };

  const openRoomDetails = async (room) => {
    setSelectedRoom(room);
    try {
      const detailed = await api.getRoom(room.id);
      setSelectedRoom(detailed);
    } catch {
      // Keep summary card data if refresh fails
    }
  };

  if (guestMode) {
    return (
      <GuestPortalView
        rooms={rooms}
        onRequestSubmitted={() => loadBoard({ silent: true })}
        onBackToBoard={closeGuestPortal}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:flex">
      {/* Desktop Sticky Sidebar */}
      <aside
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:justify-between lg:overflow-y-auto text-slate-200 border-r border-white/10"
      >
        <div>
          {/* Brand Lockup */}
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4B062] text-[#16130C] shadow-xs">
              <BedDouble className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">Butler</p>
              <p className="text-[11px] text-stone-400">Housekeeping Ops</p>
            </div>
          </div>

          <div className="px-3 py-5 space-y-6">
            <div>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                Workspace
              </p>
              <nav className="space-y-1">
                {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                  const active = activeView === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveView(key)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active
                          ? 'bg-[#D4B062]/15 text-[#E6C987] ring-1 ring-inset ring-[#D4B062]/30'
                          : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        {label}
                      </span>
                      {key === 'tasks' && stats.pendingTasks > 0 && (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                          {stats.pendingTasks}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Guest Desk
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setRequestModal({ open: true, tab: 'submit' })}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  New Request
                </button>
                <button
                  type="button"
                  onClick={() => setRequestModal({ open: true, tab: 'review' })}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                >
                  <span className="flex items-center gap-2.5">
                    <AlertTriangle className="h-4 w-4" />
                    Review Queue
                  </span>
                  {reviewRequests.length > 0 && (
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                      {reviewRequests.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={openGuestPortal}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                >
                  <ExternalLink className="h-4 w-4" />
                  Guest QR View
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Staff Footer */}
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4B062]/20 text-xs font-bold text-[#E6C987]">
              HK
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">Floor Supervisor</p>
              <p className="truncate text-[11px] text-stone-400">{rooms.length} Rooms Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Navbar */}
        <header
          style={{ backgroundColor: 'var(--bg-header)' }}
          className="sticky top-0 z-20 border-b border-[var(--border-subtle)] backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-text)] lg:hidden">
                <BedDouble className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Butler Grand Hotel
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Housekeeping &amp; Room Turnover Board
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Online / Offline status pill */}
              <span
                style={
                  isOnline
                    ? {
                        backgroundColor: 'var(--ready-bg)',
                        color: 'var(--ready-text)',
                        borderColor: 'var(--ready-ring)'
                      }
                    : {
                        backgroundColor: 'var(--danger-bg)',
                        color: 'var(--danger-text)',
                        borderColor: 'var(--danger-border)'
                      }
                }
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              >
                {isOnline ? (
                  <>
                    <Wifi className="h-3 w-3" />
                    Online
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" />
                    Offline
                  </>
                )}
              </span>

              {/* Day / Night Theme Toggle */}
              <ThemeToggle />

              {/* Notification Bell (opens Review Queue) */}
              <button
                type="button"
                onClick={() => setRequestModal({ open: true, tab: 'review' })}
                aria-label="Open guest request notifications"
                className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Bell className="h-4 w-4" />
                {reviewRequests.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {reviewRequests.length}
                  </span>
                )}
              </button>

              {/* Live Date Pill */}
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs">
                <Calendar className="h-3.5 w-3.5 text-[var(--brand)]" />
                <div className="leading-tight">
                  <span className="block text-[9px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Today
                  </span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {getFormattedToday()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => loadBoard({ silent: true })}
                disabled={refreshing}
                aria-label="Refresh board"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Mobile Navigation Bar */}
          <div className="border-t border-[var(--border-subtle)] px-4 py-2 lg:hidden">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = activeView === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveView(key)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[var(--brand)] text-[var(--brand-text)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5 sm:px-6">
          {/* Hero Greeting + Primary Emerald CTA */}
          <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brand-soft-text)]">
                Housekeeping Overview
              </p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {getGreeting()}, Team
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Tap any room to assign a cleaner, check out a guest, or complete tasks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openGuestPortal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Guest QR View
              </button>

              {reviewRequests.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRequestModal({ open: true, tab: 'review' })}
                  style={{
                    backgroundColor: 'var(--dirty-bg)',
                    color: 'var(--dirty-text)',
                    borderColor: 'var(--dirty-ring)'
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition hover:opacity-90"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {reviewRequests.length} needs review
                </button>
              )}

              <button
                type="button"
                onClick={() => setRequestModal({ open: true, tab: 'submit' })}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-text)] shadow-xs transition hover:bg-[var(--brand-hover)] sm:text-sm"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>+ Guest Request</span>
              </button>
            </div>
          </section>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger-text)',
                borderColor: 'var(--danger-border)'
              }}
              className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadBoard()}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
              >
                Retry
              </button>
            </div>
          )}

          {/* 5 Colored Top-Accent KPI Cards */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => {
                setActiveView('board');
                setMobileTab('dirty');
              }}
              className="rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-amber-500 bg-[var(--bg-surface)] p-3.5 text-left shadow-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Dirty Rooms</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stats.dirty}
              </p>
              <p style={{ color: 'var(--dirty-text)' }} className="mt-0.5 text-[11px] font-medium">
                Needs turnover
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('board');
                setMobileTab('occupied');
              }}
              className="rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-sky-500 bg-[var(--bg-surface)] p-3.5 text-left shadow-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Occupied</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-500">
                  <BedDouble className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stats.occupied}
              </p>
              <p style={{ color: 'var(--occupied-text)' }} className="mt-0.5 text-[11px] font-medium">
                Active guests
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('board');
                setMobileTab('ready');
              }}
              className="rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-emerald-500 bg-[var(--bg-surface)] p-3.5 text-left shadow-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Ready</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stats.ready}
              </p>
              <p style={{ color: 'var(--ready-text)' }} className="mt-0.5 text-[11px] font-medium">
                Ready for check-in
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('board');
                setQuickFilter(quickFilter === 'arriving' ? 'all' : 'arriving');
              }}
              className="rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-violet-500 bg-[var(--bg-surface)] p-3.5 text-left shadow-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Arriving Today
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500">
                  <Clock className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stats.arrivingToday}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-violet-500">Priority rooms</p>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('tasks')}
              className="col-span-2 sm:col-span-1 rounded-2xl border border-[var(--border-subtle)] border-t-[3px] border-t-rose-500 bg-[var(--bg-surface)] p-3.5 text-left shadow-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Open Tasks</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500">
                  <ClipboardList className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stats.pendingTasks}
              </p>
              <p style={{ color: 'var(--danger-text)' }} className="mt-0.5 text-[11px] font-medium">
                Pending queue
              </p>
            </button>
          </section>

          {/* Search & Quick Filters */}
          {activeView !== 'tasks' && (
            <section className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by room number, guest, or cleaner..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:outline-none"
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
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[var(--brand)] text-[var(--brand-text)] shadow-xs'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {filter.key === 'arriving' && <Clock className="h-3 w-3" />}
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Active Workspace Content */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((col) => (
                <div
                  key={col}
                  className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-column)] p-3.5"
                >
                  <div className="h-5 w-28 animate-pulse rounded bg-[var(--bg-subtle)]" />
                  <div className="h-32 animate-pulse rounded-2xl bg-[var(--bg-surface)]" />
                  <div className="h-32 animate-pulse rounded-2xl bg-[var(--bg-surface)]" />
                </div>
              ))}
            </div>
          ) : activeView === 'list' ? (
            <RoomsTableView
              rooms={filteredRooms}
              onSelectRoom={openRoomDetails}
              onQuickAction={handleQuickAction}
              busyRoomId={busyRoomId}
            />
          ) : activeView === 'tasks' ? (
            <TasksView
              rooms={rooms}
              onCompleteTask={handleCompleteTask}
              busyTaskId={busyTaskId}
              onSelectRoom={openRoomDetails}
            />
          ) : (
            <>
              {/* Mobile Status Tabs */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 md:hidden">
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
                          ? 'bg-[var(--brand)] text-[var(--brand-text)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                      <span>{col.label}</span>
                      <span className="opacity-75">({count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-5 md:grid-cols-3 md:items-start">
                {STATUS_COLUMNS.map((col) => {
                  const columnRooms = filteredGrouped[col.key] || [];
                  const visibleOnMobile = mobileTab === col.key ? 'block' : 'hidden md:block';

                  return (
                    <section
                      key={col.key}
                      className={`${visibleOnMobile} rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-column)] p-3.5`}
                    >
                      <div className="mb-3 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                            {col.label}
                          </h2>
                        </div>
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                          {columnRooms.length}
                        </span>
                      </div>

                      {columnRooms.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70 px-4 py-10 text-center text-xs text-[var(--text-secondary)]">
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
            </>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-xl bg-[var(--btn-dark-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--btn-dark-text)] shadow-lg ring-1 ring-white/10"
        >
          {toast}
        </div>
      )}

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
