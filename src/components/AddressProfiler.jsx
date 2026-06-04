import React from 'react';
import { User, ShieldAlert, ArrowRight, History, UserCheck, Flame, Wallet, Calendar, Shield } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { shortAddress } from '../services/blockchain';

export default function AddressProfiler({ wallets, selectedAddress, onSelectAddress }) {
  // 获取分类过滤后的钱包列表 (A类, B类, 波段)
  const [filterClass, setFilterClass] = React.useState('A');
  
  const walletsList = wallets;
  const activeWallets = walletsList.filter(w => w.class === filterClass);
  const selectedWallet = walletsList.find(w => w.address === selectedAddress) || activeWallets[0];

  const getBadge = (wClass) => {
    switch (wClass) {
      case 'A':
        return <span className="badge badge-a">A类: 庄家吸筹子账号</span>;
      case 'B':
        return <span className="badge badge-b">B类: 捆绑砸盘账户</span>;
      case 'swing':
        return <span className="badge badge-swing">波段交易地址</span>;
      case 'funding':
        return <span className="badge badge-new" style={{ color: 'var(--text-primary)', borderColor: 'var(--text-primary)' }}>砸盘资金源</span>;
      default:
        return <span className="badge badge-new">常规持仓账户</span>;
    }
  };

  // 为选中钱包整理并排序历史余额变化流水 (绘制动态持仓曲线)
  const getChartData = () => {
    if (!selectedWallet || !selectedWallet.history || selectedWallet.history.length === 0) {
      return [];
    }
    // 拷贝并按区块升序排列 (时间从旧到新)
    const sortedHistory = [...selectedWallet.history].sort((a, b) => a.block - b.block);
    
    // 如果只有一条流水，手动补一个初始点，便于图表绘制曲线
    if (sortedHistory.length === 1) {
      const single = sortedHistory[0];
      return [
        { blockStr: `初始`, balance: 0, time: single.time },
        { blockStr: `区块 #${single.block}`, balance: single.balance, time: single.time }
      ];
    }

    return sortedHistory.map(h => ({
      blockStr: `区块 #${h.block}`,
      balance: parseFloat(h.balance.toFixed(2)),
      time: new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
  };

  const chartData = getChartData();

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.6fr)', gap: '20px', minHeight: '420px', margin: '0 16px 16px 16px' }}>
      
      {/* 左侧：地址目录 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderRight: '1px solid var(--border-color)', paddingRight: '16px', overflow: 'hidden' }}>
        <h3 className="card-title" style={{ margin: 0, border: 'none', padding: 0 }}>
          钱包地址大厅
        </h3>
        
        {/* 分类选项卡 */}
        <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
          <button 
            className={`glass-btn ${filterClass === 'A' ? 'primary' : ''}`}
            style={{ padding: '4px 6px', fontSize: '0.65rem', flex: 1 }}
            onClick={() => setFilterClass('A')}
          >
            A类 (吸筹)
          </button>
          <button 
            className={`glass-btn ${filterClass === 'B' ? 'primary' : ''}`}
            style={{ padding: '4px 6px', fontSize: '0.65rem', flex: 1 }}
            onClick={() => setFilterClass('B')}
          >
            B类 (砸盘)
          </button>
          <button 
            className={`glass-btn ${filterClass === 'swing' ? 'primary' : ''}`}
            style={{ padding: '4px 6px', fontSize: '0.65rem', flex: 1 }}
            onClick={() => setFilterClass('swing')}
          >
            波段交易
          </button>
        </div>

        {/* 目录列表 */}
        <div style={{ flex: 1, overflowY: 'auto', maxHeight: '380px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {activeWallets.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              未扫描到匹配钱包，请等待链上扫描进度更新...
            </div>
          ) : (
            activeWallets.map(w => (
              <div 
                key={w.address}
                className="glass-panel"
                style={{ 
                  padding: '10px', 
                  cursor: 'pointer',
                  borderColor: selectedWallet?.address === w.address ? 'var(--accent-cyan)' : 'var(--border-color)',
                  background: selectedWallet?.address === w.address ? 'hsla(188, 90%, 50%, 0.06)' : 'var(--bg-card)',
                  transition: 'var(--transition-fast)'
                }}
                onClick={() => onSelectAddress(w.address)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600 }}>
                    {shortAddress(w.address)}
                  </span>
                  {w.balance > 10000 && <span className="badge badge-green" style={{ padding: '1px 3px', fontSize: '0.55rem' }}>鲸鱼</span>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  <span>余额: {w.balance.toFixed(0)} SATO</span>
                  <span>交互次数: {w.buyCount + w.sellCount}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 右侧：钱包画像分析 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
        {selectedWallet ? (
          <>
            {/* 钱包头部 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h4 style={{ fontFamily: 'var(--font-sans)', fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                    {selectedWallet.label}
                  </h4>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                    {selectedWallet.address}
                  </span>
                </div>
                {getBadge(selectedWallet.class)}
              </div>
            </div>

            {/* 分析置信度与年龄 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="glass-panel" style={{ padding: '8px 12px', background: 'hsla(222, 40%, 5%, 0.4)' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>AI 归类置信度评分</span>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                  {selectedWallet.confidence}%
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '8px 12px', background: 'hsla(222, 40%, 5%, 0.4)' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>首次探测区块</span>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                  #{selectedWallet.firstSeenBlock}
                </div>
              </div>
            </div>

            {/* 行为指标 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
              <h5 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                链上操作历史指标汇总
              </h5>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>曲线买入</span>
                  <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{selectedWallet.buyCount} 次</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>曲线卖出</span>
                  <span style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>{selectedWallet.sellCount} 次</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>累计转入</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedWallet.totalBought.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>累计转出</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedWallet.totalSold.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
              </div>
            </div>

            {/* 地址 SATO 持仓历史变动折线图 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
              <h5 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <History size={14} style={{ color: 'var(--accent-cyan)' }} />
                持仓变动动态曲线图 (SATO)
              </h5>
              
              {chartData.length === 0 ? (
                <div style={{ height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                  暂无持仓波动日志 (可能仅进行了非交易转移)
                </div>
              ) : (
                <div style={{ width: '100%', height: '120px', marginTop: '6px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorUserBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-cyan)" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                      <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'var(--bg-secondary)',
                          borderColor: 'var(--border-color)',
                          borderRadius: '8px',
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.65rem'
                        }}
                        formatter={(val) => [`${val} SATO`, '持有余额']}
                      />
                      <Area type="monotone" dataKey="balance" stroke="var(--accent-cyan)" strokeWidth={1.5} fillOpacity={1} fill="url(#colorUserBalance)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* B类砸盘资金追溯拓扑 */}
            {selectedWallet.class === 'B' && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <h5 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldAlert size={14} style={{ color: 'var(--accent-magenta)' }} />
                  砸盘资金来源链路追踪
                </h5>

                <div className="relation-flow" style={{ marginTop: '8px' }}>
                  <div className="flow-node source">
                    <div className="flow-node-icon">
                      <Wallet size={16} />
                    </div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>币源划转地址</span>
                    <span style={{ fontSize: '0.55rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {shortAddress(selectedWallet.fundingSource || '0xf789...5cc')}
                    </span>
                  </div>

                  <div className="flow-arrow">
                    <ArrowRight size={16} />
                  </div>

                  <div className="flow-node dumper">
                    <div className="flow-node-icon">
                      <User size={16} />
                    </div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>砸盘中转账号</span>
                    <span style={{ fontSize: '0.55rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-magenta)' }}>
                      {shortAddress(selectedWallet.address)}
                    </span>
                  </div>

                  <div className="flow-arrow">
                    <ArrowRight size={16} />
                  </div>

                  <div className="flow-node curve">
                    <div className="flow-node-icon">
                      <Flame size={16} />
                    </div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>曲线销毁</span>
                    <span style={{ fontSize: '0.55rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-green)' }}>
                      0x829f...f09
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* A类吸筹证明 */}
            {selectedWallet.class === 'A' && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h5 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <UserCheck size={14} style={{ color: 'var(--accent-cyan)' }} />
                  庄家吸筹行为指征
                </h5>
                <ul style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px', lineHeight: 1.4 }}>
                  <li><strong>大批量吸筹</strong>：首次买入高度为较早历史区块，频繁买入。</li>
                  <li><strong>分号隐藏</strong>：平均每笔买入金额偏小，平均单笔购买小额以避免链上大户监测。</li>
                  <li><strong>长线持有</strong>：只买不卖，至今未发现任何向 Hook 或销毁地址的回传行为。</li>
                  <li><strong>典型吸筹仓</strong>：账户余额随时间呈现阶梯状上升，链上活跃稳定。</li>
                </ul>
              </div>
            )}

            {/* 波段研判 */}
            {selectedWallet.class === 'swing' && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h5 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Shield size={14} style={{ color: 'var(--accent-yellow)' }} />
                  波段交易动态评级
                </h5>
                <ul style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px', lineHeight: 1.4 }}>
                  <li>波段频繁操作，同时具备买入和卖出行为。</li>
                  <li>主要基于联合曲线的局部剧烈波动进行“高抛低吸”套利。</li>
                  <li>不属于筹码沉淀仓，但提供了重要的池子交易活跃度。</li>
                </ul>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            请等待扫描器加载地址目录...
          </div>
        )}
      </div>
    </div>
  );
}
