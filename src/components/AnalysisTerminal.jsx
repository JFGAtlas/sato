import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

export default function AnalysisTerminal({ logs }) {
  const terminalRef = useRef(null);

  // 仅在终端内部滚动，防止触发外部 window 滚动下滑
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="terminal glass-panel" style={{ height: '240px', display: 'flex', flexDirection: 'column', flex: 1 }}>
      
      {/* 终端头部 */}
      <div className="terminal-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontWeight: 'bold' }}>SATO 链上解码与研判终端 v1.2.0</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="terminal-dots">
            <span className="terminal-dot red"></span>
            <span className="terminal-dot yellow"></span>
            <span className="terminal-dot green"></span>
          </div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>实时解析开启</span>
        </div>
      </div>

      {/* 终端日志内容 */}
      <div 
        ref={terminalRef}
        className="terminal-content" 
        style={{ 
          flex: 1, 
          overflowY: 'auto', 
          backgroundColor: 'var(--bg-terminal)', 
          padding: '16px', 
          margin: 0,
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          color: 'var(--accent-cyan)',
          position: 'relative'
        }}
      >
        {logs.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>
            [正在连接节点并拉取区块日志，请稍候...]
          </div>
        ) : (
          logs.map((log, index) => {
            let color = 'var(--accent-cyan)';
            let fontWeight = 'normal';

            if (log.includes('[ALERT]')) {
              color = 'var(--accent-yellow)';
              fontWeight = 'bold';
            } else if (log.includes('[DUMP]')) {
              color = 'var(--accent-magenta)';
              fontWeight = 'bold';
            } else if (log.includes('[BUY]') || log.includes('[SUCCESS]')) {
              color = 'var(--accent-green)';
            } else if (log.includes('[ERROR]')) {
              color = 'var(--accent-red)';
              fontWeight = 'bold';
            } else if (log.includes('[ANALYSIS]')) {
              color = 'var(--text-primary)';
              fontWeight = 'bold';
            } else if (log.includes('[SYSTEM]') || log.includes('[INFO]')) {
              color = 'var(--text-secondary)';
            }

            return (
              <div 
                key={index} 
                style={{ 
                  color, 
                  fontWeight, 
                  marginBottom: '6px',
                  wordBreak: 'break-all',
                  lineHeight: 1.4,
                  display: 'flex',
                  gap: '8px'
                }}
              >
                <span style={{ color: 'var(--text-muted)', userSelect: 'none' }}>&gt;</span>
                <span>{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
