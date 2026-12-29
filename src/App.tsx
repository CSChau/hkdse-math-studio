import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { SkillTree } from './components/SkillTree';
import { DiagnosticFlow } from './components/DiagnosticFlow';
import { PracticeArena } from './components/PracticeArena';
import { MistakeClinic } from './components/MistakeClinic';
import { StudioView } from './components/StudioView';
import { SpotTheTrapArena } from './components/SpotTheTrapArena';
import { SettingsExportModal } from './components/SettingsExportModal';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { useLearningStore } from './store/useLearningStore';

export const App: React.FC = () => {
  const activeView = useLearningStore((s) => s.activeView);
  const activeNodeId = useLearningStore((s) => s.activeNodeId);
  const reducedMotion = useLearningStore((s) => s.preferences?.reducedMotion ?? false);
  const storageNotice = useLearningStore((s) => s.storageNotice);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      className="min-h-screen bg-[#F6F5F0] text-[#141E28]"
    >
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <CelebrationOverlay />
      {storageNotice && (
        <div
          role="status"
          className="mx-auto mt-3 flex max-w-5xl items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs font-semibold text-[#92400E]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{storageNotice}</span>
        </div>
      )}
      <main>
        {activeView === 'skill_tree' && <SkillTree />}
        {activeView === 'diagnostic' && activeNodeId && (
          <DiagnosticFlow nodeId={activeNodeId} />
        )}
        {activeView === 'practice' && activeNodeId && (
          <PracticeArena nodeId={activeNodeId} />
        )}
        {activeView === 'mistake_clinic' && <MistakeClinic />}
        {activeView === 'studio' && <StudioView />}
        {activeView === 'spot_trap' && <SpotTheTrapArena />}
      </main>
      <SettingsExportModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};

export default App;
