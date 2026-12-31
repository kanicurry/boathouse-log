import type { ReactNode } from 'react';
import { APP_CONFIG } from '../../data/appConfig';
import { formatPoints } from '../../logic/format';
import type { TabKey } from '../../types/domain';
import {
  BoathouseTabIcon,
  EquipmentTabIcon,
  RecordTabIcon,
  TimelineTabIcon,
} from '../icons/MinimalIcons';

interface AppShellProps {
  activeTab: TabKey;
  availablePoints: number;
  onSelectTab: (tab: TabKey) => void;
  toastMessage: string | null;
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
      return <BoathouseTabIcon className="h-[18px] w-[18px]" />;
    case 'record':
      return <RecordTabIcon className="h-[18px] w-[18px]" />;
    case 'equipment':
      return <EquipmentTabIcon className="h-[18px] w-[18px]" />;
    case 'timeline':
      return <TimelineTabIcon className="h-[18px] w-[18px]" />;
  }
}

export function AppShell({
  activeTab,
  availablePoints,
  onSelectTab,
  toastMessage,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#EAE5DA]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col border-x border-rule bg-paper shadow-[0_0_0_1px_rgba(27,45,66,0.03)]">
        {/* Quiet top editorial header */}
        <header className="safe-top sticky top-0 z-20 border-b border-rule bg-paper/95 px-4 pb-2.5 backdrop-blur-sm">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h1 className="text-[15px] font-semibold tracking-[0.06em] text-navy">
                {APP_CONFIG.appName}
              </h1>
              <p className="text-[10px] tracking-[0.18em] text-ink-tertiary">
                {APP_CONFIG.subtitle}
              </p>
            </div>
            <div className="text-right">
              <span className="block text-[10px] tracking-[0.1em] text-ink-tertiary">
                保有ポイント
              </span>
              <span className="tabular-nums text-[15px] font-semibold text-cedar-dark">
                {formatPoints(availablePoints)}
              </span>
            </div>
          </div>
        </header>

        {/* Main scrolling pane */}
        <main className="flex-1 px-4 pb-28 pt-5">{children}</main>

        {/* Subtle single-line toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-[76px] left-1/2 z-30 w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2"
          >
            <div className="border border-navy/25 bg-navy px-3.5 py-2.5 text-[12px] leading-snug text-paper-surface shadow-sm">
              {toastMessage}
            </div>
          </div>
        )}

        {/* Always-visible bottom 4-tab navigation */}
        <nav
          aria-label="メインナビゲーション"
          className="safe-bottom fixed bottom-0 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-rule bg-paper-surface/95 backdrop-blur-sm"
        >
          <ul className="grid grid-cols-4">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <li key={tab.key}>
                  <button
                    type="button"
                    id={`nav-tab-${tab.key}`}
                    onClick={() => onSelectTab(tab.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-[54px] w-full flex-col items-center justify-center gap-1 transition-colors ${
                      isActive
                        ? 'text-navy'
                        : 'text-ink-tertiary hover:text-ink-secondary'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-5 top-0 h-[2px] bg-cedar"
                      />
                    )}
                    {renderTabIcon(tab.key)}
                    <span className="text-[11px] font-medium tracking-[0.06em]">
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
