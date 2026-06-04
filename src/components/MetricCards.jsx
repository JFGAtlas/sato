import React from 'react';
import { Flame, Coins, CalendarRange, TrendingUp, Sparkles } from 'lucide-react';

export default function MetricCards({ stats }) {
  const capTotal = 21.00; // 21M 总硬顶上限
  const mintedNum = parseFloat(stats.minted) || 17.87;
  const burnedNum = parseFloat(stats.burned) || 1.89;
  const remainingNum = parseFloat(stats.remaining) || 0.74;
  
  // 计算比例
  const mintedPercent = (mintedNum / capTotal) * 100;
  const burnedPercent = mintedNum > 0 ? (burnedNum / mintedNum) * 100 : 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', margin: '0 16px 16px 16px' }}>
      
      {/* 1. MINTED CARD */}
      <div className="glass-panel glow-cyan-hover" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Coins size={16} style={{ color: 'var(--accent-cyan)' }} />
            目前已铸造代币
          </span>
          <span className="badge badge-a">铸造进度</span>
        </div>
        <div style={{ marginTop: '8px' }}>
          <span className="cyber-number" style={{ fontSize: '2.2rem', color: 'var(--text-primary)', textShadow: '0 0 10px rgba(255,255,255,0.1)' }}>
            {mintedNum.toFixed(2)}M
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px', fontFamily: 'var(--font-mono)' }}>
            SATO
          </span>
        </div>
        
        {/* 21M上限进度条 */}
        <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden', marginTop: '8px' }}>
          <div style={{ width: `${mintedPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-magenta))' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          <span>最大供应上限: 21.00M</span>
          <span>已铸造 {mintedPercent.toFixed(1)}%</span>
        </div>
      </div>

      {/* 2. BURNED CARD */}
      <div className="glass-panel glow-magenta-hover" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={16} style={{ color: 'var(--accent-magenta)' }} />
            永久销毁代币
          </span>
          <span className="badge badge-b">通缩比例</span>
        </div>
        <div style={{ marginTop: '8px' }}>
          <span className="cyber-number" style={{ fontSize: '2.2rem', color: 'var(--accent-magenta)', textShadow: 'var(--glow-magenta)' }}>
            {burnedNum.toFixed(2)}M
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px', fontFamily: 'var(--font-mono)' }}>
            SATO
          </span>
        </div>

        {/* 销毁详情 */}
        <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden', marginTop: '8px' }}>
          <div style={{ width: `${Math.min(100, (burnedNum / 5) * 100)}%`, height: '100%', backgroundColor: 'var(--accent-magenta)' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          <span>销毁占总铸造比</span>
          <span>{burnedPercent.toFixed(1)}%</span>
        </div>
      </div>

      {/* 3. REMAINING CARD */}
      <div className="glass-panel glow-cyan-hover" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CalendarRange size={16} style={{ color: 'var(--accent-cyan)' }} />
            还可以铸造代币剩余
          </span>
          <span className="badge badge-swing">稀缺性</span>
        </div>
        <div style={{ marginTop: '8px' }}>
          <span className="cyber-number" style={{ fontSize: '2.2rem', color: 'var(--accent-cyan)', textShadow: 'var(--glow-cyan)' }}>
            {remainingNum.toFixed(2)}M
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px', fontFamily: 'var(--font-mono)' }}>
            SATO
          </span>
        </div>

        {/* 剩余进度条 */}
        <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden', marginTop: '8px' }}>
          <div style={{ width: `${Math.max(0, Math.min(100, (remainingNum / 3) * 100))}%`, height: '100%', backgroundColor: 'var(--accent-cyan)' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          <span>剩余铸造空间占总上限</span>
          <span>约 {((remainingNum / capTotal) * 100).toFixed(1)}%</span>
        </div>
      </div>

      {/* 4. PRICE & DYNAMICS */}
      <div className="glass-panel glow-cyan-hover" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={16} style={{ color: 'var(--accent-green)' }} />
            联合曲线实时单价
          </span>
          <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            <Sparkles size={8} />
            监控中
          </span>
        </div>
        <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column' }}>
          <span className="cyber-number" style={{ fontSize: '1.6rem', color: 'var(--accent-green)' }}>
            {stats.priceEth} <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', fontWeight: 400, color: 'var(--text-secondary)' }}>ETH</span>
          </span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
            ≈ ${stats.priceUsd} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>USD</span>
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', borderTop: '1px solid var(--border-color)', paddingTop: '6px', marginTop: '4px' }}>
          <span>24小时链上资金流向</span>
          <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>主网即时换算</span>
        </div>
      </div>

    </div>
  );
}
