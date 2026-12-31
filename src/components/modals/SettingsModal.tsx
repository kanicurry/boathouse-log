import type { SaveData } from '../../types/domain';
import { ModalSheet } from '../layout/ModalSheet';
import { BackupSection } from '../timeline/BackupSection';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  saveData: SaveData;
  onRestoreSaveData: (data: SaveData) => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  saveData,
  onRestoreSaveData,
  onNotify,
}: SettingsModalProps) {
  function handleRestore(data: SaveData) {
    onRestoreSaveData(data);
    onClose();
  }

  return (
    <ModalSheet
      open={open}
      title="データ管理・引き継ぎ"
      subtitle="ローカル保存 / 引き継ぎの呪文"
      onClose={onClose}
    >
      <BackupSection
        saveData={saveData}
        onRestoreSaveData={handleRestore}
        onNotify={onNotify}
      />
    </ModalSheet>
  );
}
