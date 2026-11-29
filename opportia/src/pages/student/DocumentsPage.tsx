import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { getDocuments, saveDocuments, type DocumentItem } from '../../data/mockWorkspace';

export function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentItem[]>(() => getDocuments());
  const [newTitle, setNewTitle] = useState('');

  const readyCount = docs.filter((d) => d.status === 'ready').length;
  const applicableCount = docs.filter((d) => d.status !== 'not_applicable').length;
  const readinessPct = applicableCount === 0 ? 0 : Math.round((readyCount / applicableCount) * 100);

  const updateStatus = (id: string, status: DocumentItem['status']) => {
    const next = docs.map((d) =>
      d.id === id ? { ...d, status, updated_at: new Date().toISOString() } : d
    );
    setDocs(next);
    saveDocuments(next);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const next: DocumentItem[] = [
      {
        id: `doc-${Date.now()}`,
        doc_type: 'other',
        title: newTitle.trim(),
        status: 'in_progress',
        updated_at: new Date().toISOString(),
      },
      ...docs,
    ];
    setDocs(next);
    saveDocuments(next);
    setNewTitle('');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Document Readiness Passport"
        subtitle={`Overall Document Readiness: ${readinessPct}% (${readyCount}/${applicableCount} ready)`}
      />

      <div className="op-card p-4 mb-4">
        <div className="d-flex justify-content-between small fw-semibold mb-2">
          <span>Document Readiness</span>
          <span>{readinessPct}%</span>
        </div>
        <div className="progress mb-3" style={{ height: '8px' }}>
          <div className="progress-bar bg-success" style={{ width: `${readinessPct}%` }} />
        </div>
        <form onSubmit={handleAdd} className="input-group input-group-sm">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add another document (e.g., Caste Certificate, LOR)..."
            className="form-control"
          />
          <button type="submit" className="btn btn-op-primary">Add Document</button>
        </form>
      </div>

      <div className="d-flex flex-column gap-2">
        {docs.map((doc) => (
          <div key={doc.id} className="op-card p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <div className="fw-semibold small">{doc.title}</div>
              <div className="small op-text-secondary text-capitalize" style={{ fontSize: '12px' }}>
                {doc.doc_type.replace(/_/g, ' ')}
              </div>
            </div>
            <select
              value={doc.status}
              onChange={(e) => updateStatus(doc.id, e.target.value as DocumentItem['status'])}
              className="form-select form-select-sm"
              style={{ width: '160px' }}
              aria-label={`Status for ${doc.title}`}
            >
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="ready">Ready</option>
              <option value="not_applicable">Not Applicable</option>
            </select>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
