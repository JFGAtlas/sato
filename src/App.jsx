import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MetricCards from './components/MetricCards';
import ChartsPanel from './components/ChartsPanel';
import AddressTable from './components/AddressTable';
import InsightCenter from './components/InsightCenter';
import AnalysisTerminal from './components/AnalysisTerminal';
import { blockchainService } from './services/blockchain';

export default function App() {
  const [mode, setMode] = useState(blockchainService.mode);
  const [stats, setStats] = useState(blockchainService.getStats());
  const [transactions, setTransactions] = useState(blockchainService.getTransactions());
  const [wallets, setWallets] = useState(blockchainService.getWallets());
  const [priceHistory, setPriceHistory] = useState(blockchainService.getPriceHistory());
  const [logs, setLogs] = useState(blockchainService.getTerminalLogs());

  // 配置变量
  const [rpcUrl, setRpcUrl] = useState('');
  const [etherscanKey, setEtherscanKey] = useState('');

  // 页面首次加载，立即开启以太坊链上扫描器
  useEffect(() => {
    blockchainService.startScanner();
  }, []);

  // 接收配置修改并重新初始化扫描器
  const handleConfigChange = (newMode, rpc, key) => {
    blockchainService.setMode(newMode, rpc, key);
    setMode(newMode);
    setRpcUrl(rpc);
    setEtherscanKey(key);
    
    // 立即刷新数据状态
    setStats(blockchainService.getStats());
    setTransactions(blockchainService.getTransactions());
    setWallets(blockchainService.getWallets());
    setPriceHistory([...blockchainService.getPriceHistory()]);
    setLogs([...blockchainService.getTerminalLogs()]);
  };

  // 定时刷新 UI 状态
  useEffect(() => {
    const timer = setInterval(() => {
      setStats(blockchainService.getStats());
      setTransactions(blockchainService.getTransactions());
      setWallets(blockchainService.getWallets());
      setPriceHistory([...blockchainService.getPriceHistory()]);
      setLogs([...blockchainService.getTerminalLogs()]);
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  // 计算饼图持仓占比
  const getWalletDistribution = () => {
    let A = 0;
    let B = 0;
    let swing = 0;
    const currentWallets = blockchainService.getWallets();
    
    currentWallets.forEach(w => {
      if (w.class === 'A') A += w.balance;
      else if (w.class === 'B') B += w.totalSold; // 砸盘代币总池
      else if (w.class === 'swing') swing += w.balance;
    });

    // 转换为 M 计量
    A = A / 1000000;
    B = B / 1000000;
    swing = swing / 1000000;

    const totalCirculating = parseFloat(stats.netCirculating) || 15.98;
    const other = Math.max(0.5, totalCirculating - A - B - swing);

    return {
      A: parseFloat(A.toFixed(2)),
      B: parseFloat(B.toFixed(2)),
      swing: parseFloat(swing.toFixed(2)),
      other: parseFloat(other.toFixed(2))
    };
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      
      {/* 1. 头部看板状态条 */}
      <Header 
        stats={stats}
        mode={mode} 
        onConfigChange={handleConfigChange}
        rpcUrl={rpcUrl}
        etherscanKey={etherscanKey}
      />

      {/* 2. 核心指标统计卡片 */}
      <MetricCards stats={stats} />

      {/* 3. 中部双栏：交易曲线与持仓饼图 (左) + 研判情报中心 (右) */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', 
          gap: '16px', 
          margin: '0 16px 16px 16px',
          alignItems: 'stretch'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <ChartsPanel 
            priceHistory={priceHistory} 
            walletDistribution={getWalletDistribution()} 
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <InsightCenter wallets={wallets} transactions={transactions} />
        </div>
      </div>

      {/* 4. 底层排版：宽屏持仓地址大厅 (左) + 链上解码终端 (右) */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', 
          gap: '16px', 
          margin: '0 16px 16px 16px',
          alignItems: 'start'
        }}
      >
        {/* 全宽地址明细表（含行内折叠历史持仓折线图） */}
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <AddressTable wallets={wallets} />
        </div>

        {/* 链上解码终端，已修复自动滚动滑行 bug */}
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <AnalysisTerminal logs={logs} />
        </div>
      </div>
      
      {/* 页脚 */}
      <footer style={{ marginTop: 'auto', padding: '20px 16px', borderTop: '1px solid var(--border-color)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
        SATO 链上智能监控与情报中心 | 基于以太坊主网联合曲线机制实时算力
      </footer>

    </div>
  );
}
