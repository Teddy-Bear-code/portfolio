import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_APPROVALS,
  DEMO_CLIENT,
  DEMO_PROJECTS,
  DEMO_ROOMS,
  DEMO_TASKS,
  DEMO_TICKER,
  type ApprovalItem,
  type DemoAgent,
  type DemoRoom,
  type DemoTask,
} from '../../data/aiOfficeDemo';
import './pixel-office.css';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
}

function useDocumentVisible() {
  const [visible, setVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible',
  );
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  return visible;
}

function statusLabel(status: DemoTask['status']) {
  switch (status) {
    case 'todo':
      return '待辦';
    case 'doing':
      return '進行中';
    case 'review':
      return '複審';
    case 'done':
      return '完成';
  }
}

function agentHasPending(
  agent: DemoAgent,
  approvals: ApprovalItem[],
  tasks: DemoTask[],
): boolean {
  if (!agent.pendingKey) return false;
  if (agent.pendingKey === 'approvals') return approvals.length > 0;
  if (agent.pendingKey === 'review-copy') {
    return tasks.some((t) => t.id === 'D001-T01' && t.status === 'review');
  }
  if (agent.pendingKey === 'security-review') {
    return tasks.some((t) => t.id === 'D001-T02' && (t.status === 'doing' || t.status === 'review'));
  }
  return false;
}

function formatDemoClock(date: Date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

function RoomCard({
  room,
  bubbleText,
  showBubbles,
  reducedMotion,
  pendingAgentIds,
  onAgentActivate,
}: {
  room: DemoRoom;
  bubbleText: string;
  showBubbles: boolean;
  reducedMotion: boolean;
  pendingAgentIds: Set<string>;
  onAgentActivate: (roomId: string, agentId: string) => void;
}) {
  return (
    <article className="po-room" style={{ ['--room-accent' as string]: room.accent }}>
      <header className="po-room-head">
        <span>
          {room.code} {room.nameZh}
        </span>
        <span className="po-room-en">{room.nameEn}</span>
        {room.badge && (
          <span
            className={`po-room-badge${room.badge.tone === 'ok' ? ' po-room-badge--ok' : ''}`}
          >
            {room.badge.label}
          </span>
        )}
      </header>
      <div className="po-room-stage">
        <div className="po-bubble-slot" aria-hidden={!showBubbles}>
          {bubbleText && (
            <div className={`po-bubble${showBubbles ? ' is-visible' : ''}`}>{bubbleText}</div>
          )}
        </div>

        <div className="po-desk" style={{ left: 18, top: 118 }} aria-hidden="true" />
        <div className="po-desk" style={{ right: 22, top: 126 }} aria-hidden="true" />
        <div className="po-plant" style={{ left: 8, bottom: 40 }} aria-hidden="true" />
        <div className="po-plant" style={{ right: 10, top: 96 }} aria-hidden="true" />
        {room.id === 'r03' && (
          <>
            <div className="po-server" style={{ left: 10, top: 78 }} aria-hidden="true" />
            <div className="po-server" style={{ left: 28, top: 78 }} aria-hidden="true" />
          </>
        )}

        <div className="po-actors">
          {room.agents.map((agent, i) => {
            const pending = pendingAgentIds.has(agent.id);
            const clickable = pending;
            return (
              <div
                key={agent.id}
                className={`po-agent ${i % 2 === 0 ? 'po-agent--a' : 'po-agent--b'}${clickable ? ' is-clickable' : ''}`}
                style={{
                  ['--agent-color' as string]: agent.color,
                  animationDelay: reducedMotion ? undefined : `${i * 0.35}s`,
                }}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                aria-label={
                  clickable
                    ? `${agent.name}：有待處理項目，點擊切換氣泡`
                    : undefined
                }
                onClick={
                  clickable
                    ? () => onAgentActivate(room.id, agent.id)
                    : undefined
                }
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onAgentActivate(room.id, agent.id);
                        }
                      }
                    : undefined
                }
              >
                {pending && <div className="po-agent-bang" aria-hidden="true">!</div>}
                <div className="po-agent-body" aria-hidden="true" />
                <div className="po-agent-name">{agent.name}</div>
              </div>
            );
          })}
        </div>
      </div>
      <footer className="po-room-footer">
        {room.agents.map((a) => a.roleLabel).join(' · ')}
      </footer>
    </article>
  );
}

export function PixelOfficeDemo() {
  const reducedMotion = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const [panel, setPanel] = useState<'office' | 'board' | 'approvals'>('office');
  const [tasks, setTasks] = useState(DEMO_TASKS);
  const [approvals, setApprovals] = useState(DEMO_APPROVALS);
  const [decisionLog, setDecisionLog] = useState(0);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [globalBubbleIndex, setGlobalBubbleIndex] = useState(0);
  const [showBubbles, setShowBubbles] = useState(true);
  const [roomBubbleIndex, setRoomBubbleIndex] = useState<Record<string, number>>({});
  const [demoClock] = useState(() => formatDemoClock(new Date()));

  const paused = !visible || reducedMotion;

  useEffect(() => {
    if (paused) return;
    let fadeTimer: number | undefined;
    const tickerTimer = window.setInterval(() => {
      setTickerIndex((i) => (i + 1) % DEMO_TICKER.length);
    }, 3200);
    const bubbleTimer = window.setInterval(() => {
      setShowBubbles(false);
      fadeTimer = window.setTimeout(() => {
        setGlobalBubbleIndex((i) => i + 1);
        setShowBubbles(true);
      }, 280);
    }, 4200);
    return () => {
      window.clearInterval(tickerTimer);
      window.clearInterval(bubbleTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
    };
  }, [paused]);

  const doneCount = useMemo(
    () => tasks.filter((t) => t.status === 'done').length,
    [tasks],
  );

  const pendingAgentIds = useMemo(() => {
    const ids = new Set<string>();
    for (const room of DEMO_ROOMS) {
      for (const agent of room.agents) {
        if (agentHasPending(agent, approvals, tasks)) ids.add(agent.id);
      }
    }
    return ids;
  }, [approvals, tasks]);

  const decide = (item: ApprovalItem, approved: boolean) => {
    setApprovals((prev) => prev.filter((a) => a.id !== item.id));
    setDecisionLog((n) => n + 1);
    if (approved) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === item.taskId ? { ...t, status: item.nextStatus } : t,
        ),
      );
    }
  };

  const onAgentActivate = (roomId: string, agentId: string) => {
    const room = DEMO_ROOMS.find((r) => r.id === roomId);
    const agent = room?.agents.find((a) => a.id === agentId);
    if (!agent) return;
    setRoomBubbleIndex((prev) => ({
      ...prev,
      [roomId]: ((prev[roomId] ?? globalBubbleIndex) + 1) % agent.bubbles.length,
    }));
    setShowBubbles(true);
  };

  const bubbleForRoom = (room: DemoRoom) => {
    const primary = room.agents[0];
    if (!primary) return '';
    const idx = roomBubbleIndex[room.id] ?? globalBubbleIndex;
    return primary.bubbles[idx % primary.bubbles.length] ?? '';
  };

  return (
    <div
      className={`pixel-office${paused ? ' is-paused' : ''}`}
      role="region"
      aria-label="Teddy's AI Company Pixel Office 互動示範"
    >
      <div className="po-bar">
        <div className="po-title">Teddy 的 AI 公司 · Pixel Office（Demo）</div>
        <span className="po-chip po-chip--log">
          任務日誌 {doneCount}/{tasks.length}
          {decisionLog > 0 ? ` · 決策 ${decisionLog}` : ''}
        </span>
        <span className="po-chip po-chip--queue">公文匣 {approvals.length}</span>
        <span className="po-chip po-chip--wait">等你 {approvals.length}</span>
        <button
          type="button"
          className="po-chip po-chip--btn"
          aria-pressed={panel === 'board'}
          onClick={() => setPanel((p) => (p === 'board' ? 'office' : 'board'))}
        >
          任務看板
        </button>
        <button
          type="button"
          className="po-chip po-chip--btn"
          aria-pressed={panel === 'approvals'}
          onClick={() => setPanel((p) => (p === 'approvals' ? 'office' : 'approvals'))}
        >
          決策牆
        </button>
        <p className="po-hint">
          點「任務看板 / 決策牆」切換本機示範面板。帶「!」的員工可點擊，手動切換該房間氣泡（氣泡也會自動輪播）。資料皆為虛構。
        </p>
      </div>

      <div className="po-mid">
        <div className="po-panel" style={{ borderColor: '#92400e' }}>
          <h3>公司狀態</h3>
          <p style={{ margin: 0, fontSize: '0.7rem' }}>
            {DEMO_CLIENT}
            <br />
            <span style={{ color: '#94a3b8' }}>示範更新 · {demoClock}</span>
          </p>
        </div>
        <div className="po-panel">
          <h3>專案進度</h3>
          <div className="po-progress">
            {DEMO_PROJECTS.map((p) => (
              <div key={p.id} className="po-progress-row">
                <span>
                  {p.id} {p.name}
                </span>
                <div className="po-progress-track" aria-hidden="true">
                  <div
                    className="po-progress-fill"
                    style={{ transform: `scaleX(${p.progress / 100})`, width: '100%' }}
                  />
                </div>
                <span>{p.progress}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="po-panel">
          <h3>最新動態</h3>
          <div className="po-ticker">
            <div className="po-ticker-inner is-active" key={tickerIndex}>
              {DEMO_TICKER[tickerIndex]}
            </div>
          </div>
        </div>
      </div>

      {panel === 'office' && (
        <div className="po-grid">
          {DEMO_ROOMS.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              bubbleText={bubbleForRoom(room)}
              showBubbles={showBubbles || reducedMotion}
              reducedMotion={reducedMotion}
              pendingAgentIds={pendingAgentIds}
              onAgentActivate={onAgentActivate}
            />
          ))}
        </div>
      )}

      {panel === 'board' && (
        <div className="po-side">
          <div className="po-panel">
            <h3>任務看板（虛構）</h3>
            <ul className="po-board-list">
              {tasks.map((task) => (
                <li key={task.id} className="po-board-item">
                  <div>
                    <strong>{task.id}</strong> {task.title}
                  </div>
                  <div>
                    <span className={`po-status po-status--${task.status}`}>
                      {statusLabel(task.status)}
                    </span>{' '}
                    · {task.owner}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="po-panel">
            <h3>同步說明</h3>
            <p style={{ margin: 0, fontSize: '0.7rem', color: '#cbd5e1' }}>
              狀態會同步到任務卡、看板與儀表板。此示範只改 React
              state，不會發網路請求、也不會寫入外部系統。
            </p>
          </div>
        </div>
      )}

      {panel === 'approvals' && (
        <div className="po-side">
          <div className="po-panel">
            <h3>公文匣 / 核准佇列</h3>
            {approvals.length === 0 ? (
              <p className="po-empty">佇列已清空（示範）。可重新整理頁面重置。</p>
            ) : (
              <ul className="po-approval-list">
                {approvals.map((item) => (
                  <li key={item.id} className="po-approval-item">
                    <div>
                      <strong>{item.title}</strong>
                    </div>
                    <div style={{ color: '#94a3b8' }}>{item.from}</div>
                    <div>{item.summary}</div>
                    <div className="po-approval-actions">
                      <button type="button" className="approve" onClick={() => decide(item, true)}>
                        核准（示範）
                      </button>
                      <button type="button" className="reject" onClick={() => decide(item, false)}>
                        退回（示範）
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="po-panel">
            <h3>硬性護欄（示意）</h3>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.7rem' }}>
              <li>不部署、不對外發訊息、不 merge（需明確核准）</li>
              <li>未定價格標為 TBD</li>
              <li>自審不算通過，必須不同 AI 複審</li>
            </ul>
          </div>
        </div>
      )}

      <p className="po-demo-note">
        此為作品集公開示範：角色名稱與任務皆為虛構；真實系統為私人環境，畫面僅供風格參考，未提交任何私有截圖或資料。
      </p>
    </div>
  );
}
