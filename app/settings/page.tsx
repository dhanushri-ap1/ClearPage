"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ComfortControls } from "@/components/accessibility/ComfortControls";
import { learningModes } from "@/components/shell";
import { useApp, type LearningMode } from "@/lib/context/AppContext";

export default function SettingsPage() {
  const { settings, setMode } = useApp();

  return (
    <AppShell>
      <div className="settings-page">
        <header className="page-heading"><h1>Comfort settings</h1></header>
        <ComfortControls />
        <label className="form-label">Default photo explanation format
          <select className="input mt-1" value={settings.mode} onChange={(event) => setMode(event.target.value as LearningMode)}>
            {learningModes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
    </AppShell>
  );
}
