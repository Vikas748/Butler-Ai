import { CheckCircle2, ClipboardList } from 'lucide-react';

const TYPE_STYLES = {
  cleaning: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
  guest_request: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
  maintenance: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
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
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
        <ClipboardList className="mx-auto mb-2 h-6 w-6 text-stone-400" />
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
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs ${
              !isPending ? 'opacity-65' : ''
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectRoom(task.room)}
                  className="text-xs font-bold text-stone-900 underline decoration-stone-300 underline-offset-2 hover:decoration-stone-700"
                >
                  Room {task.room.roomNumber}
                </button>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                    TYPE_STYLES[task.taskType] || 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {task.taskType.replace('_', ' ')}
                </span>
                {task.assignedTo && (
                  <span className="text-xs text-stone-500">· {task.assignedTo}</span>
                )}
              </div>
              <p className={`text-sm font-medium ${!isPending ? 'line-through text-stone-500' : 'text-stone-900'}`}>
                {task.title}
              </p>
            </div>

            {isPending ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onCompleteTask(task.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B18E42] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#9C7B34] disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isBusy ? 'Completing...' : 'Mark Done'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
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
