import React, { useState } from 'react';
import { Settings, Copy, Check, ShieldAlert, Cpu, RefreshCw } from 'lucide-react';
import { shortAddress } from '../services/blockchain';

export default function Header({ 
  stats,
  mode, 
  onConfigChange, 
  rpcUrl, 
  etherscanKey 
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inputRpc, setInputRpc] = useState(rpcUrl);
  const [inputKey, setInputKey] = useState(etherscanKey);
  const [inputMode, setInputMode] = useState(mode);

  const satoAddress = '0x829f4B62EEBE12Af653b4dD4fFc480966F7d7f09';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(satoAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    onConfigChange(inputMode, inputRpc, inputKey);
    setShowSettings(false);
  };

  const isScanning = stats.isScanning === true || stats.isScanning === 'true';

  return (
    <header className="glass-panel" style={{ margin: '16px', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Logo 与 合约信息 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="pulse-cyan" style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-magenta))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 'bold', fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>
            S0
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.35rem', fontWeight: 800, background: 'linear-gradient(90deg, var(--text-primary), var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.05em' }}>
              SATO 链上实时数据监测与情报看板
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              <span style={{ fontFamily: 'var(--font-mono)' }}>合约地址: {satoAddress}</span>
              <button 
                onClick={copyToClipboard} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                title="复制合约地址"
              >
                {copied ? <Check size={12} style={{ color: 'var(--accent-green)' }} /> : <Copy size={12} />}
              </button>
            </div>
          </div>
        </div>

        {/* 状态指示区 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          
          {/* 同步状态 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: isScanning ? 'var(--accent-yellow)' : 'var(--accent-green)', 
              animation: 'flow-pulse 1.5s infinite' 
            }}></div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
              {isScanning ? '主网数据倒序拉取中...' : '链上数据已同步 (最新)'}
            </span>
          </div>

          {/* 最新高度 */}
          <div className="glass-panel" style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', background: 'hsla(222, 40%, 4%, 0.5)', borderRadius: '6px' }}>
            <Cpu size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              区块高度: <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>#{stats.blockNumber}</span>
            </span>
          </div>

          {/* 设置按钮 */}
          <button className="glass-btn primary" onClick={() => setShowSettings(true)}>
            <Settings size={14} />
            <span>配置节点</span>
          </button>
        </div>
      </div>

      {/* 扫描进度条 */}
      {isScanning && (
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px', fontFamily: 'var(--font-mono)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={12} className="spin" style={{ animation: 'spin 2s linear infinite', color: 'var(--accent-yellow)' }} />
              <span>正在倒序扫描 Transfer 日志 (部署高度: #25015094)</span>
            </div>
            <span>同步进度: {stats.scanProgress}% (研判置信度: {stats.scanAccuracy}%)</span>
          </div>
          <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${stats.scanProgress}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-yellow), var(--accent-cyan))' }}></div>
          </div>
        </div>
      )}

      {/* 设置对话框 */}
      {showSettings && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
              配置以太坊节点数据引擎
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>以太坊 RPC 节点地址</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="例如: https://eth.llamarpc.com"
                value={inputRpc}
                onChange={(e) => setInputRpc(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                支持任意标准的以太坊主网节点，留空将自动在内置的公共节点间轮询容灾。
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>ETHERSCAN API KEY (选填)</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="Etherscan 秘钥"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                填入后可解锁更高频率的智能合约调用与事件审计。
              </span>
            </div>

            <div className="badge badge-swing" style={{ display: 'flex', padding: '10px', gap: '10px', textTransform: 'none', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', lineHeight: 1.4 }}>
              <ShieldAlert size={20} style={{ flexShrink: 0 }} />
              <span>
                数据说明：系统将直接读取主网 SATO 的原生 Transfer 事件日志并进行钱包全量拓扑计算，所有分析均在本地安全运行。
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button className="glass-btn" onClick={() => setShowSettings(false)}>
                取消
              </button>
              <button className="glass-btn primary" onClick={handleSave}>
                保存并重启扫描
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
