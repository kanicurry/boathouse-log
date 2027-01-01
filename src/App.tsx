import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BoathouseTab } from './components/boathouse/BoathouseTab';
import { EquipmentTab, type EquipmentFilter } from './components/equipment/EquipmentTab';
import { AppShell, type ToastState } from './components/layout/AppShell';
import { ArrivalModal } from './components/modals/ArrivalModal';
import { GuideModal } from './components/modals/GuideModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { RecordTab, type LogDraft } from './components/record/RecordTab';
import { TimelineTab, type TimelineSubTab } from './components/timeline/TimelineTab';
import { APP_CONFIG } from './data/appConfig';
import { STANDARD_EQUIPMENT } from './data/equipment';
import { findCatalogItemName, getBargainSlotState, type BargainOffer } from './logic/bargain';
import { getBoathouseStatus } from './logic/boathouse';
import { buildChronicle, getHomeHeadlineNote } from './logic/chronicle';
import { isItemEquipped, toggleEquippedItem } from './logic/equip';
import { formatPoints, getTodayDateString } from './logic/format';
import { calculateLogPoints, calculateTotals } from './logic/points';
import {
  detectNewRouteArrival,
  getRouteStatus,
  getUnlockedWaterTypes,
  type RouteArrivalEvent,
} from './logic/route';
import {
  loadLastCategory,
  loadSkyPreference,
  loadWaterPreference,
  persistLastCategory,
  persistSkyPreference,
  persistWaterPreference,
  type SkyPreference,
  type WaterPreference,
} from './storage/preferences';
import { loadSaveData, persistSaveData } from './storage/repository';
import type { LogCategory, SaveData, TabKey, TrainingLog, WaterType } from './types/domain';

function createLogId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [skyPreference, setSkyPreference] = useState<SkyPreference>(() => loadSkyPreference());
  const [waterPreference, setWaterPreference] = useState<WaterPreference>(() =>
    loadWaterPreference(),
  );
  const [lastCategory, setLastCategory] = useState<LogCategory>(() => loadLastCategory());
  const [activeTab, setActiveTab] = useState<TabKey>('boathouse');
  const [timelineSubTab, setTimelineSubTab] = useState<TimelineSubTab>('map');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentFilter>(() =>
    STANDARD_EQUIPMENT.some((item) => !saveData.purchases.some((p) => p.itemId === item.id))
      ? 'exchange'
      : 'display',
  );
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [arrivalEvent, setArrivalEvent] = useState<RouteArrivalEvent | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = APP_CONFIG.appName;
  }, []);

  useEffect(() => {
    persistSaveData(saveData);
  }, [saveData]);

  useEffect(() => {
    persistSkyPreference(skyPreference);
  }, [skyPreference]);

  useEffect(() => {
    persistWaterPreference(waterPreference);
  }, [waterPreference]);

  useEffect(() => {
    persistLastCategory(lastCategory);
  }, [lastCategory]);

  const showToast = useCallback(
    (
      message: string,
      options?: { actionLabel?: string; onAction?: () => void; durationMs?: number },
    ) => {
      setToast({
        message,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const duration = options?.durationMs ?? (options?.actionLabel ? 4800 : 3200);
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, duration);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const totals = useMemo(
    () => calculateTotals(saveData.logs, saveData.purchases),
    [saveData.logs, saveData.purchases],
  );

  const boathouse = useMemo(
    () =>
      getBoathouseStatus(
        totals.rowingDistanceTenthsKm,
        saveData.logs,
        saveData.createdAt,
      ),
    [totals.rowingDistanceTenthsKm, saveData.logs, saveData.createdAt],
  );

  const route = useMemo(
    () => getRouteStatus(totals.rowingDistanceTenthsKm),
    [totals.rowingDistanceTenthsKm],
  );

  const unlockedWaterTypes = useMemo(
    () => getUnlockedWaterTypes(totals.rowingDistanceTenthsKm),
    [totals.rowingDistanceTenthsKm],
  );

  const effectiveWaterType: WaterType =
    waterPreference !== 'auto' && unlockedWaterTypes.has(waterPreference)
      ? waterPreference
      : route.currentStop.waterType;

  const bargainState = useMemo(
    () => getBargainSlotState(saveData.logSaveCount, saveData.purchases),
    [saveData.logSaveCount, saveData.purchases],
  );

  const chronicle = useMemo(
    () => buildChronicle(saveData.logs, saveData.purchases),
    [saveData.logs, saveData.purchases],
  );

  const headlineNote = useMemo(
    () => getHomeHeadlineNote(chronicle, saveData.purchases, saveData.logs.length),
    [chronicle, saveData.purchases, saveData.logs.length],
  );

  function handleSelectTab(tab: TabKey) {
    if (tab === activeTab) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (tab === 'equipment' && equipmentFilter === 'exchange') {
        const hasUnownedStandard = STANDARD_EQUIPMENT.some(
          (item) => !saveData.purchases.some((p) => p.itemId === item.id),
        );
        if (!hasUnownedStandard) {
          setEquipmentFilter('display');
        }
      }
      setActiveTab(tab);
      window.scrollTo({ top: 0 });
    }
  }

  function handleSaveNewLog(draft: LogDraft) {
    const newLog: TrainingLog = {
      id: createLogId(),
      date: draft.date,
      category: draft.category,
      distanceTenthsKm: draft.distanceTenthsKm,
      memo: draft.memo,
      createdAt: new Date().toISOString(),
    };
    const gained = calculateLogPoints(newLog.category, newLog.distanceTenthsKm);
    const prevRowingTenthsKm = totals.rowingDistanceTenthsKm;
    const prevLevel = boathouse.grade.level;

    const nextLogs = [newLog, ...saveData.logs];
    const nextTotals = calculateTotals(nextLogs, saveData.purchases);
    const nextBoathouse = getBoathouseStatus(
      nextTotals.rowingDistanceTenthsKm,
      nextLogs,
      saveData.createdAt,
    );

    const arrival = detectNewRouteArrival({
      trigger: 'create',
      prevRowingTenthsKm,
      nextRowingTenthsKm: nextTotals.rowingDistanceTenthsKm,
      arrivedDate: draft.date,
      nextLogs,
    });

    setLastCategory(draft.category);
    setSaveData((prev) => ({
      ...prev,
      logSaveCount: prev.logSaveCount + 1,
      logs: [newLog, ...prev.logs],
    }));

    if (arrival) {
      setArrivalEvent(arrival);
    } else if (nextBoathouse.grade.level > prevLevel) {
      showToast(
        `記録を保存しました（+${formatPoints(gained)}）— 艇庫が「${nextBoathouse.grade.name}」へ。`,
      );
    } else {
      showToast(`記録を保存しました（+${formatPoints(gained)}）。`);
    }
  }

  function handleUpdateLog(id: string, draft: LogDraft) {
    setSaveData((prev) => ({
      ...prev,
      logs: prev.logs.map((log) =>
        log.id === id
          ? {
              ...log,
              date: draft.date,
              category: draft.category,
              distanceTenthsKm: draft.distanceTenthsKm,
              memo: draft.memo,
            }
          : log,
      ),
    }));
    showToast('記録を更新しました。');
  }

  function handleDeleteLog(id: string) {
    const deletedIndex = saveData.logs.findIndex((log) => log.id === id);
    const deletedLog = deletedIndex >= 0 ? saveData.logs[deletedIndex] : undefined;
    if (!deletedLog) return;

    setSaveData((prev) => ({
      ...prev,
      logs: prev.logs.filter((log) => log.id !== id),
    }));

    showToast('記録を削除しました。', {
      actionLabel: '元に戻す',
      durationMs: 4800,
      onAction: () => {
        setSaveData((prev) => {
          if (prev.logs.some((l) => l.id === deletedLog.id)) {
            return prev;
          }
          const restored = [...prev.logs];
          const insertAt = Math.min(deletedIndex, restored.length);
          restored.splice(insertAt, 0, deletedLog);
          return {
            ...prev,
            logs: restored,
          };
        });
        showToast('記録を元に戻しました。');
      },
    });
  }

  function handleBuyBargain(offer: BargainOffer, cycleIndex: number) {
    if (totals.availablePoints < offer.price) return;
    if (saveData.purchases.some((p) => p.itemId === offer.itemId)) return;

    setSaveData((prev) => ({
      ...prev,
      purchases: [
        ...prev.purchases,
        {
          itemId: offer.itemId,
          purchasedAt: getTodayDateString(),
          pricePaid: offer.price,
          source: offer.kind,
          bargainCycleIndex: cycleIndex,
        },
      ],
    }));
    showToast(`「${offer.name}」を入手しました。`);
  }

  function handleBuyStandard(itemId: string, price: number) {
    if (totals.availablePoints < price) return;
    if (saveData.purchases.some((p) => p.itemId === itemId)) return;

    const item = STANDARD_EQUIPMENT.find((i) => i.id === itemId);
    setSaveData((prev) => ({
      ...prev,
      purchases: [
        ...prev.purchases,
        {
          itemId,
          purchasedAt: getTodayDateString(),
          pricePaid: price,
          source: 'standard',
        },
      ],
    }));
    showToast(`「${item?.name ?? itemId}」を交換しました。`);
  }

  function handleToggleEquip(itemId: string) {
    const ownedIds = new Set(saveData.purchases.map((p) => p.itemId));
    if (!ownedIds.has(itemId)) return;

    const wasEquipped = isItemEquipped(saveData.equippedSlots, itemId);
    const nextSlots = toggleEquippedItem(saveData.equippedSlots, itemId, ownedIds);
    const itemName = findCatalogItemName(itemId);

    setSaveData((prev) => ({
      ...prev,
      equippedSlots: nextSlots,
    }));

    showToast(
      wasEquipped
        ? `「${itemName}」の展示を外しました。`
        : `「${itemName}」をホームに展示しました。`,
    );
  }

  function handleRestoreSaveData(restored: SaveData) {
    setSaveData(restored);
    showToast('バックアップからデータを復元しました。');
  }

  function handleOpenMapFromArrival() {
    setArrivalEvent(null);
    setTimelineSubTab('map');
    setActiveTab('timeline');
    window.scrollTo({ top: 0 });
  }

  function handleGoToEquipmentDisplay() {
    setEquipmentFilter('display');
    setActiveTab('equipment');
    window.scrollTo({ top: 0 });
  }

  function handleGoToTimelineMap() {
    setTimelineSubTab('map');
    setActiveTab('timeline');
    window.scrollTo({ top: 0 });
  }

  function handleGoToTimelineChronicle() {
    setTimelineSubTab('chronicle');
    setActiveTab('timeline');
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        availablePoints={totals.availablePoints}
        onSelectTab={handleSelectTab}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        toast={toast}
      >
        {activeTab === 'boathouse' && (
          <BoathouseTab
            boathouse={boathouse}
            route={route}
            equippedSlots={saveData.equippedSlots}
            skyPreference={skyPreference}
            effectiveWaterType={effectiveWaterType}
            headlineNote={headlineNote}
            monthlyRowingTenthsKm={totals.monthlyRowingDistanceTenthsKm}
            ownedEquipmentCount={saveData.purchases.length}
            onGoToRecord={() => handleSelectTab('record')}
            onGoToEquipmentDisplay={handleGoToEquipmentDisplay}
            onGoToTimelineMap={handleGoToTimelineMap}
            onGoToTimelineChronicle={handleGoToTimelineChronicle}
          />
        )}

        {activeTab === 'record' && (
          <RecordTab
            defaultCategory={lastCategory}
            logs={saveData.logs}
            purchases={saveData.purchases}
            onSaveNewLog={handleSaveNewLog}
            onUpdateLog={handleUpdateLog}
            onDeleteLog={handleDeleteLog}
          />
        )}

        {activeTab === 'equipment' && (
          <EquipmentTab
            availablePoints={totals.availablePoints}
            bargainState={bargainState}
            purchases={saveData.purchases}
            equippedSlots={saveData.equippedSlots}
            activeFilter={equipmentFilter}
            onChangeFilter={setEquipmentFilter}
            onBuyBargain={handleBuyBargain}
            onBuyStandard={handleBuyStandard}
            onToggleEquip={handleToggleEquip}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineTab
            totals={totals}
            route={route}
            chronicle={chronicle}
            activeSubTab={timelineSubTab}
            onChangeSubTab={setTimelineSubTab}
          />
        )}
      </AppShell>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        skyPreference={skyPreference}
        onChangeSkyPreference={setSkyPreference}
        waterPreference={waterPreference}
        unlockedWaterTypes={unlockedWaterTypes}
        onChangeWaterPreference={setWaterPreference}
        saveData={saveData}
        onRestoreSaveData={handleRestoreSaveData}
        onNotify={(msg) => showToast(msg)}
      />

      <ArrivalModal
        arrival={arrivalEvent}
        onClose={() => setArrivalEvent(null)}
        onViewMap={handleOpenMapFromArrival}
      />
    </>
  );
}

export default App;
