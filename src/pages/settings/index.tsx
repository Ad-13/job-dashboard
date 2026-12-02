import { AppearanceSettings } from '@/features/appearance/AppearanceSettings';
import { WeeklyGoalSettings } from '@/features/weekly-goal/WeeklyGoalSettings';
import { PageHeader, Panel } from '@/shared/ui';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="Settings"
        lede="How the dashboard looks and what it counts. Your choices are kept in this browser."
      />
      <Panel title="Appearance">
        <AppearanceSettings />
      </Panel>
      <Panel title="Daily goal">
        <p className={styles.hint}>
          Applications per working day. The weekly goal is five days of it. The Today page counts
          vacancies you mark as applied and rows in the Applications tab; going over the goal counts
          too.
        </p>
        <WeeklyGoalSettings />
      </Panel>
    </div>
  );
}
