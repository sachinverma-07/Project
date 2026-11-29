import { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { getRoadmapTasks, saveRoadmapTasks, type RoadmapTaskItem } from '../../data/mockWorkspace';

export function RoadmapPage() {
  const [tasks, setTasks] = useState<RoadmapTaskItem[]>(() => getRoadmapTasks());

  const completed = tasks.filter((t) => t.is_completed).length;
  const pct = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  const toggleTask = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, is_completed: !t.is_completed } : t));
    setTasks(next);
    saveRoadmapTasks(next);
  };

  const deleteTask = (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    saveRoadmapTasks(next);
  };

  return (
    <AppLayout>
      <PageHeader
        title="Personalized 30-Day Roadmap"
        subtitle={`Progress: ${completed}/${tasks.length} tasks completed (${pct}%)`}
      />

      <div className="op-card p-3 mb-4">
        <div className="progress" style={{ height: '8px' }}>
          <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="row g-4">
        {([1, 2, 3, 4] as const).map((week) => {
          const weekTasks = tasks.filter((t) => t.week_number === week);
          return (
            <div key={week} className="col-md-6">
              <div className="op-card p-4 h-100">
                <div className="small fw-bold text-uppercase text-primary mb-3">Week {week}</div>
                {weekTasks.length === 0 ? (
                  <p className="small op-text-secondary mb-0">No tasks in Week {week}.</p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {weekTasks.map((t) => (
                      <div key={t.id} className="p-3 rounded-3 border d-flex justify-content-between gap-2">
                        <div className="form-check mb-0">
                          <input
                            id={`task-${t.id}`}
                            type="checkbox"
                            checked={t.is_completed}
                            onChange={() => toggleTask(t.id)}
                            className="form-check-input"
                          />
                          <label
                            htmlFor={`task-${t.id}`}
                            className={`form-check-label small ${t.is_completed ? 'text-decoration-line-through op-text-secondary' : 'fw-semibold'}`}
                          >
                            {t.title}
                            <div className="fw-normal op-text-secondary" style={{ fontSize: '12px' }}>
                              {t.description}
                            </div>
                          </label>
                        </div>
                        <button type="button" onClick={() => deleteTask(t.id)} className="btn btn-sm text-danger p-0 align-self-start">
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
