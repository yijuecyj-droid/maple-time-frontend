import { useCallback, useEffect, useState } from "react";
import { ApiClient, LevelInfo } from "../shared/api";

interface LevelPageProps {
  api: ApiClient;
  sellerId: string;
}

const feeRateByLevelName: Record<string, number> = {
  新手: 12,
  成长: 10,
  成熟: 8,
  大师: 6,
  传奇: 6,
  殿堂: 6,
};

const segmentLabels = ["I", "II", "III", "IV"];

function feeRateFor(level: LevelInfo): number {
  // Presentation fallback only: the backend should eventually return the fee rate in LevelInfo.
  return feeRateByLevelName[level.name] ?? 12;
}

function segmentLabel(segment: number): string {
  return segmentLabels[segment - 1] ?? String(segment);
}

export function LevelPage({ api, sellerId }: LevelPageProps) {
  const [level, setLevel] = useState<LevelInfo | null>(null);
  const [error, setError] = useState("");

  const loadLevel = useCallback(async () => {
    setError("");
    try {
      setLevel(await api.getLevel(sellerId));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "等级加载失败，请再试一次");
    }
  }, [api, sellerId]);

  useEffect(() => {
    void loadLevel();
  }, [loadLevel]);

  if (!level) {
    return (
      <section className="card level-page level-page--status">
        <h2>我的等级</h2>
        {error ? (
          <div className="status-message status-message--error" role="alert">
            <span aria-hidden="true">🍂</span>
            <div><strong>暂时没看见成长记录</strong><p>{error}</p></div>
          </div>
        ) : (
          <div className="status-message status-message--loading" role="status">
            <span aria-hidden="true">🍁</span>
            <div><strong>正在看看枫叶长到哪了</strong><p>你的每一步成长都在这里。</p></div>
          </div>
        )}
      </section>
    );
  }

  const totalForLevel = level.totalExp + level.toNextLevel;
  const progress = totalForLevel === 0 ? 0 : (level.totalExp / totalForLevel) * 100;
  const feeRate = feeRateFor(level);

  return (
    <section className="card level-page">
      <div className="level-hero">
        <div className="level-title-group">
          <span className="pixel-kicker">GROWTH RECORD</span>
          <h2>{level.name}</h2>
          <p className="level-segment">
            <span className="level-segment-badge">SEGMENT {segmentLabel(level.segment)}</span>
            <span className="level-segment-copy">第 {level.segment} 段</span>
          </p>
        </div>
        <div className="level-emblem" aria-hidden="true">🍁</div>
      </div>

      <div className="level-stats">
        <div className="level-exp-block">
          <span>累计经验</span>
          <p className="level-exp">{level.totalExp} EXP</p>
        </div>
        <div className="level-fee-block">
          <span>当前费率</span>
          <strong>{feeRate}%</strong>
          <small>· 升级更低</small>
        </div>
      </div>

      <div className="level-progress-block">
        <div className="level-progress-heading">
          <strong>向下一等级生长</strong>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="level-track">
          <div
            className="level-progress"
            role="progressbar"
            aria-label="等级进度"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="level-next">距离下一等级 <strong>还差 {level.toNextLevel} EXP</strong></p>
      </div>

      <div className="level-note">
        <span aria-hidden="true">🌱</span>
        <p><strong>每一单都算数</strong>完成订单后,经验会在结算后到账</p>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="btn-secondary" type="button" onClick={() => void loadLevel()}>
        刷新等级
      </button>
    </section>
  );
}
