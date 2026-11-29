import { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import { getAllUsers, saveAllUsers, type StoredAccount } from '../../lib/mockAuth';
import { getApplications } from '../../data/mockWorkspace';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function AdminStudentsPage() {
  const { user: activeAdmin } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<StoredAccount[]>(() => getAllUsers());
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'employer' | 'admin'>('all');
  const [search, setSearch] = useState('');
  const apps = getApplications();

  const logAction = (action: string, target: StoredAccount) => {
    try {
      const raw = localStorage.getItem('opportia_audit_log');
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.unshift({
        id: `audit-${Date.now()}`,
        admin_email: activeAdmin?.email || 'admin@opportia.com',
        action,
        target_id: target.id,
        title: `${target.name} (${target.email})`,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('opportia_audit_log', JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const toggleSuspend = (target: StoredAccount) => {
    if (target.email === activeAdmin?.email) return;
    const next = users.map((u) =>
      u.id === target.id ? { ...u, suspended: !u.suspended } : u
    );
    setUsers(next);
    saveAllUsers(next);
    logAction(target.suspended ? 'reactivate_user' : 'suspend_user', target);
    showToast(target.suspended ? `Reactivated ${target.name}.` : `Suspended ${target.name}.`, 'info');
  };

  const promoteToAdmin = (target: StoredAccount) => {
    const next = users.map((u) =>
      u.id === target.id ? { ...u, role: 'admin' as const } : u
    );
    setUsers(next);
    saveAllUsers(next);
    logAction('promote_to_admin', target);
    showToast(`Promoted ${target.name} to Admin.`, 'success');
  };

  const deleteUser = (target: StoredAccount) => {
    if (target.email === activeAdmin?.email) return;
    const next = users.filter((u) => u.id !== target.id);
    setUsers(next);
    saveAllUsers(next);
    logAction('delete_user', target);
    showToast(`Deleted user ${target.name}.`, 'info');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesRole && matchesQ;
    });
  }, [users, roleFilter, search]);

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Manage Users (Students, Employers & Admins)"
        subtitle="View profiles and activity, suspend or reactivate accounts, delete accounts, or promote to admin."
      />

      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-7">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-5">
            <select
              className="form-select form-select-sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
            >
              <option value="all">All Roles ({users.length})</option>
              <option value="student">Students</option>
              <option value="employer">Employers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="bi-people" title="No users found" message="Try clearing your search or role filter." />
      ) : (
        <div className="op-card p-3">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Applications</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const appCount = apps.filter(
                    (a) => (a.student_email || '').toLowerCase() === u.email.toLowerCase()
                  ).length;
                  const isSelf = u.email.toLowerCase() === activeAdmin?.email.toLowerCase();

                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="fw-semibold">{u.name}</div>
                        <div className="op-text-secondary">{u.email}</div>
                      </td>
                      <td>
                        <span className="badge text-bg-light border text-dark text-uppercase">{u.role}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.suspended ? 'text-bg-danger' : 'text-bg-success'}`}>
                          {u.suspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td>{u.role === 'student' ? appCount : '—'}</td>
                      <td className="text-end">
                        {!isSelf && (
                          <div className="d-inline-flex flex-wrap gap-1 justify-content-end">
                            <button
                              type="button"
                              onClick={() => toggleSuspend(u)}
                              className="btn btn-outline-warning btn-sm py-0 px-2"
                            >
                              {u.suspended ? 'Reactivate' : 'Suspend'}
                            </button>
                            {u.role === 'student' && (
                              <button
                                type="button"
                                onClick={() => promoteToAdmin(u)}
                                className="btn btn-outline-primary btn-sm py-0 px-2"
                              >
                                Promote Admin
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteUser(u)}
                              className="btn btn-outline-danger btn-sm py-0 px-2"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
