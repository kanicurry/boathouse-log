import { APP_CONFIG } from '../../data/appConfig';
import { CATEGORY_LIST } from '../../data/economy';
import { ModalSheet } from '../layout/ModalSheet';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  return (
    <ModalSheet
      open={open}
      title="このアプリについて"
      subtitle={`${APP_CONFIG.appName} v${APP_CONFIG.version}`}
      onClose={onClose}
    >
      <div className="space-y-4 text-[12.5px] leading-relaxed text-ink-secondary">
        <section className="space-y-2 rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
          <h3 className="text-[12px] font-semibold tracking-[0.04em] text-navy">
            ポイント式・距離ルール
          </h3>
          <dl className="divide-y divide-rule/70 rounded-xl bg-paper px-3">
            {CATEGORY_LIST.map((cat) => (
              <div key={cat.id} className="flex items-baseline justify-between gap-3 py-2">
                <dt className="font-medium text-navy">{cat.label}</dt>
                <dd className="tabular-nums text-right text-[11px] text-ink-secondary">
                  {cat.pointFormulaLabel}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-[11px] text-ink-tertiary">
            距離入力は 0.1〜100.0km（小数第1位まで）。「ラン」は陸上別枠として集計され、艇庫・聖地航路には加算されません。
          </p>
        </section>

        <section className="space-y-1.5 rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
          <h3 className="text-[12px] font-semibold tracking-[0.04em] text-navy">
            艇庫と聖地巡礼（0〜2,000km）
          </h3>
          <p>
            乗艇・エルゴの累計漕破距離に応じて、岸辺の艇台から木造艇庫まで7段階で整い、戸田から沖縄までの33拠点を巡ります。2,000km 達成後も延長距離と築年数が静かに積み上がります。
          </p>
        </section>

        <section className="space-y-1.5 rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
          <h3 className="text-[12px] font-semibold tracking-[0.04em] text-navy">
            掘り出し物・艇庫に飾る
          </h3>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              <strong className="font-medium text-ink">掘り出し物</strong>
              ：時間や曜日ではなく、記録を3回保存するたびに入れ替わります。未購入の品も再び巡ってきます。
            </li>
            <li>
              <strong className="font-medium text-ink">艇庫に飾る</strong>
              ：購入済みの対象備品は3スロット（艇／オール／小物）でホーム画面の艇庫に飾れます。
            </li>
          </ul>
        </section>

        <section className="space-y-1.5 rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
          <h3 className="text-[12px] font-semibold tracking-[0.04em] text-navy">
            非ペナルティ・ローカル完結
          </h3>
          <p>
            休養日や未記録期間による劣化・衰退・連続途切れペナルティはありません。記録は端末内のみに保存されるため、機種変更時は右上の歯車ボタンから「引き継ぎの呪文」を控えてください。
          </p>
        </section>
      </div>
    </ModalSheet>
  );
}
