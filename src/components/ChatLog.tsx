import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ChatFontSize, LogMessage } from '../game/types';

interface ChatLogProps {
  logs: LogMessage[];
  fontSize?: ChatFontSize;
}

export const ChatLog: React.FC<ChatLogProps> = ({ logs, fontSize = 'normal' }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [channel, setChannel] = useState<'all' | LogMessage['channel']>('all');
  const [lastSeenId, setLastSeenId] = useState(0);
  const endRef = useRef<HTMLDivElement | null>(null);

  const visible = channel === 'all' ? logs : logs.filter((l) => l.channel === channel);
  const latestId = logs.length > 0 ? logs[logs.length - 1].id : 0;
  const unread = collapsed ? Math.max(0, logs.filter((l) => l.id > lastSeenId).length) : 0;

  useEffect(() => {
    if (!collapsed) {
      setLastSeenId(latestId);
      endRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [visible.length, collapsed, latestId]);

  const colorFor = (c: LogMessage['channel']) => {
    switch (c) {
      case 'loot':
        return 'text-[#f5cf6e]';
      case 'combat':
        return 'text-[#f09286]';
      case 'quest':
        return 'text-[#7ce0b0]';
      case 'skill':
        return 'text-[#8cccf5]';
      default:
        return 'text-[#e0d5c1]';
    }
  };

  return (
    <div className="pointer-events-auto w-[min(390px,42vw)] rpg-panel rounded-md overflow-hidden flex flex-col">
      <div className="rpg-panel-header flex items-center justify-between px-2.5">
        <div className="flex items-center gap-0.5">
          {(['all', 'game', 'skill', 'combat', 'loot', 'quest'] as const).map((ch) => (
            <button
              key={ch}
              onClick={() => setChannel(ch)}
              className={`px-2 py-1.5 text-[11px] font-medium capitalize whitespace-nowrap border-b-2 transition-colors ${
                channel === ch
                  ? 'border-[#e5bd67] text-[#ffefc4]'
                  : 'border-transparent text-[#9e927f] hover:text-[#e0d5c1]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {unread > 0 && (
            <span className="font-mono text-[10px] text-[#f5ca56] tabular-nums">+{unread}</span>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="text-[#b8aa93] hover:text-[#f7ebd2] p-0.5"
            title={collapsed ? 'Expand log' : 'Collapse log'}
          >
            {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>
      {!collapsed && (
        <div
          className={`h-[112px] overflow-y-auto rpg-scroll px-2.5 py-1.5 space-y-1 leading-snug bg-[#100c08]/75 ${
            fontSize === 'large' ? 'text-[13px]' : fontSize === 'compact' ? 'text-[10.5px]' : 'text-[11.5px]'
          }`}
        >
          {visible.slice(-30).map((m) => (
            <div key={m.id} className="flex gap-2">
              <span className="font-mono text-[10px] text-[#736757] shrink-0 pt-[1px] tabular-nums">{m.time}</span>
              <span className={colorFor(m.channel)}>{m.text}</span>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      )}
    </div>
  );
};
