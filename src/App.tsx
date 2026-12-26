import React, { useState } from 'react';
import { Header } from './components/Header';
import { SkillTree } from './components/SkillTree';
import { DiagnosticFlow } from './components/DiagnosticFlow';
import { PracticeArena } from './components/PracticeArena';
import { MistakeClinic } from './components/MistakeClinic';
import { SettingsExportModal } from './components/SettingsExportModal';
import { useLearningStore } from './store/useLearningStore';

export const App: React.FC = () => {
  const activeView = useLearningStore((s) => s.activeView);
  const activeNodeId = useLearningStore((s) => s.activeNodeId);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16202A]">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main>
        {activeView === 'skill_tree' && <SkillTree />}
        {activeView === 'diagnostic' && activeNodeId && (
          <DiagnosticFlow nodeId={activeNodeId} />
        )}
        {activeView === 'practice' && activeNodeId && (
          <PracticeArena nodeId={activeNodeId} />
        )}
        {activeView === 'mistake_clinic' && <MistakeClinic />}
      </main>
      <SettingsExportModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};

export default App;
