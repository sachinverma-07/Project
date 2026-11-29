import { AppLayout } from '../components/layout/AppLayout';
import { PageHeader, EmptyState } from '../components/common/StateBlocks';

export function ModuleShellPage({
  title,
  moduleNumber,
  mode = 'student',
}: {
  title: string;
  moduleNumber: number;
  mode?: 'student' | 'admin';
}) {
  return (
    <AppLayout mode={mode}>
      <PageHeader
        title={title}
        subtitle={`Scheduled for Module ${moduleNumber} in the step-by-step build plan.`}
      />
      <EmptyState
        icon="bi-layers"
        title={`${title} — Coming in Module ${moduleNumber}`}
        message="Module 1 (setup, theme system, layout, routing, and Supabase client) is active. Approve Module 2 to continue building."
      />
    </AppLayout>
  );
}
