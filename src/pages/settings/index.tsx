import { AppearanceSettings } from '@/features/appearance/AppearanceSettings';
import { PageHeader, Panel } from '@/shared/ui';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="Settings"
        lede="How the dashboard looks. Your choice is kept in this browser."
      />
      <Panel title="Appearance">
        <AppearanceSettings />
      </Panel>
    </div>
  );
}
