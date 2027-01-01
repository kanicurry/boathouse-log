import type { ReactNode } from 'react';
import { APP_CONFIG } from '../../data/appConfig';
import { formatPoints } from '../../logic/format';
import type { TabKey } from '../../types/domain';
import {
  BoathouseTabIcon,
  EquipmentTabIcon,
  HelpIcon,
  RecordTabIcon,
  SettingsIcon,
  TimelineTabIcon,
} from '../icons/MinimalIcons';

export interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface AppShellProps {
  activeTab: TabKey;
  availablePoints: number;
  onSelectTab: (tab: TabKey) => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
  toast: ToastState | null;
  children: ReactNode;
}

const TABS: readonly { key: TabKey; label: string }[] = [
  { key: 'boathouse', label: '艇庫' },
  { key: 'record', label: '記録' },
  { key: 'equipment', label: '設備' },
  { key: 'timeline', label: '年表' },
];

function renderTabIcon(key: TabKey) {
  switch (key) {
    case 'boathouse':
      return <BoathouseTabIcon className="h-[19px] w-[19px]" />;
    case 'record':
      return <RecordTabIcon className="h-[19px] w-[19px]" />;
    case 'equipment':
      return <EquipmentTabIcon className="h-[19px] w-[19px]" />;
    case 'timeline':
      return <TimelineTabIcon className="h-[19px] w-[19px]" />;
  }
}

export function AppShell({
  activeTab,
  availablePoints,
  onSelectTab,
  onOpenGuide,
  onOpenSettings,
  toast,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#E8E2D7]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-paper shadow-[0_0_24px_rgba(27,45,66,0.06)]">
        {/* Quiet native-feel header with ? and Settings buttons */}
        <header className="safe-top sticky top-0 z-20 border-b border-rule/80 bg-paper/95 px-4 pb-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-semibold tracking-[0.04em] text-navy">
                {APP_CONFIG.appName}
              </h1>
              <p className="text-[10px] tracking-[0.14em] text-ink-tertiary">
                {APP_CONFIG.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <span className="tabular-nums mr-1 rounded-full bg-cedar-tint px-2.5 py-1 text-[13px] font-semibold text-cedar-dark">
                {formatPoints(availablePoints)}
              </span>

              <button
                type="button"
                id="header-guide-button"
                onClick={onOpenGuide}
                aria-label="このアプリについて"
                className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-xl text-ink-secondary transition-colors hover:bg-paper-subtle hover:text-navy"
              >
                <HelpIcon className="h-[19px] w-[19px]" />
              </button>

              <button
                type="button"
                id="header-settings-button"
                onClick={onOpenSettings}
                aria-label="設定とデータ管理"
                className="flex min-h-[44px] min-w-[40px] items-center justify-center rounded-xl text-ink-secondary transition-colors hover:bg-paper-subtle hover:text-navy"
              >
                <SettingsIcon className="h-[19px] w-[19px]" />
              </button>
            </div>
          </div>
        </header>

        {/* Main scrolling content */}
        <main className="flex-1 px-4 pb-28 pt-4">{children}</main>

        {/* Subtle rounded toast with optional Undo action */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-[80px] left-1/2 z-30 w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2 ${
              toast.actionLabel ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="flex items-center justify-between gap-3 rounded-xl bg-navy px-4 py-2 text-[12px] leading-snug text-paper-surface shadow-md">
              <span className="py-1">{toast.message}</span>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={toast.onAction}
                  className="min-h-[38px] shrink-0 rounded-lg bg-paper-surface/15 px-3 text-[12px] font-semibold text-paper-surface transition-colors hover:bg-paper-surface/25"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Always-visible bottom 4-tab navigation */}
        <nav
          aria-label="メインナビゲーション"
          className="safe-bottom fixed bottom-0 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-rule/80 bg-paper-surface/95 shadow-[0_-2px_10px_rgba(27,45,66,0.04)] backdrop-blur-md"
        >
          <ul className="grid grid-cols-4 px-1">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <li key={tab.key}>
                  <button
                    type="button"
                    id={`nav-tab-${tab.key}`}
                    onClick={() => onSelectTab(tab.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-[56px] w-full flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                      isActive
                        ? 'text-navy'
                        : 'text-ink-tertiary hover:text-ink-secondary'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0.5 h-[2.5px] w-8 rounded-full bg-cedar"
                      />
                    )}
                    {renderTabIcon(tab.key)}
                    <span className="text-[11px] font-medium tracking-[0.04em]">
                      {tab.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
