import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Copy, Check, Info, TrendingUp, RefreshCw, Wallet, ShieldCheck, Flame } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { shortAddress } from '../services/blockchain';

export default function AddressTable({ wallets }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [sortBy, setSortBy] = useState('balance'); // 'balance' or 'txCount'
  const [expandedAddress, setExpandedAddress] = useState(null);
  const [copiedAddr, setCopiedAddr] = useState(null);

  const copyAddress = (e, addr) => {
    e.stopPropagation();
    navigator.clipboard.writeText(addr);
    setCopiedAddr(addr);
    setTimeout(() => setCopiedAddr(null), 2000);
  };

  const toggleRow = (addr) => {
    if (expandedAddress === addr) {
      setExpandedAddress(null);
    } else {
      setExpandedAddress(addr);
    }
  };

  // 1. 过滤与排序地址列表
  const processedWallets = wallets
    .filter(w => {
      const matchesSearch = w.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.label.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesClass = filterClass === 'all' || w.class === filterClass;
      return matchesSearch && matchesClass;
    })
    .sort((a, b) => {
      if (sortBy === 'balance') {
        return b.balance - a.balance;
      }
      return (b.buyCount + b.sellCount) - (a.buyCount + a.sellCount);
    });

  const getCategoryBadge = (wClass) => {
    switch (wClass) {
      case 'A':
        return <span className="badge badge-a" style={{ fontSize: '0.65rem' }}>A类: 庄家吸筹</span>;
      case 'B':
        return <span className="badge badge-b" style={{ fontSize: '0.65rem' }}>B类: 捆绑砸盘</span>;
      case 'swing':
        return <span className="badge badge-swing" style={{ fontSize: '0.65rem' }}>波段交易</span>;
      default:
        return <span className="badge badge-new" style={{ fontSize: '0.65rem' }}>常规持仓</span>;
    }
  };

  // 提取最新的操作动态文字
  const getRecentAction = (w) => {
    if (!w.history || w.history.length === 0) return '无即时动向';
    
    // 按区块排序
    const sorted = [...w.history].sort((a, b) => b.block - a.block);
    const last = sorted[0];
    const absVal = Math.abs(last.amount).toLocaleString(undefined, { maximumFractionDigits: 1 });
    
    return last.amount > 0 ? (
      <span style={{ color: 'var(--accent-green)' }}>
        转入 +{absVal} SATO
      </span>
    ) : (
      <span style={{ color: 'var(--accent-red)' }}>
        转出 -{absVal} SATO
      </span>
    );
  };

  // 获取 Recharts 所需的历史折线图数据
  const getChartData = (w) => {
    if (!w.history || w.history.length === 0) return [];
    // 按区块从小到大排序
    const sorted = [...w.history].sort((a, b) => a.block - b.block);
    if (sorted.length === 1) {
      return [
        { name: '初始', balance: 0 },
        { name: `区块 #${sorted[0].block}`, balance: parseFloat(sorted[0].balance.toFixed(2)) }
      ];
    }
    return sorted.map(h => ({
      name: `块 #${h.block}`,
      balance: parseFloat(h.balance.toFixed(2)),
      time: new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', margin: '0 16px 16px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 搜索与过滤工具栏 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h3 className="card-title" style={{ margin: 0, border: 'none', padding: 0 }}>
            链上实时地址监控大厅 (实时解析)
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            点击任意地址行，可展开查看该地址的 **SATO 历史持仓变化折线图** 及其完整的币流拓扑关系。
          </p>
        </div>

        {/* 组合过滤器 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          
          {/* 搜索 */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="glass-input" 
              placeholder="搜索钱包地址 / 标签..."
              style={{ paddingLeft: '30px', width: '220px', fontSize: '0.8rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* 分类过滤 */}
          <select 
            className="glass-input" 
            style={{ fontSize: '0.8rem', cursor: 'pointer' }}
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
          >
            <option value="all">显示全部归类</option>
            <option value="A">A类：庄家分号吸筹</option>
            <option value="B">B类：捆绑砸盘账户</option>
            <option value="swing">波段交易地址</option>
            <option value="general">常规持仓账户</option>
          </select>

          {/* 排序 */}
          <select 
            className="glass-input" 
            style={{ fontSize: '0.8rem', cursor: 'pointer' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="balance">按持仓数量排序</option>
            <option value="txCount">按交易频次排序</option>
          </select>
        </div>
      </div>

      {/* 主数据大表 */}
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ color: 'var(--text-secondary)', borderBottom: '2px solid var(--border-color)', height: '40px' }}>
              <th style={{ padding: '8px 12px', width: '50px' }}>状态</th>
              <th style={{ padding: '8px 12px' }}>钱包地址</th>
              <th style={{ padding: '8px 12px' }}>AI 归类评级</th>
              <th style={{ padding: '8px 12px' }}>地址标签</th>
              <th style={{ padding: '8px 12px', textAlign: 'right' }}>SATO 持仓余额</th>
              <th style={{ padding: '8px 12px' }}>筹码主要来源 (怎么得来的)</th>
              <th style={{ padding: '8px 12px', textAlign: 'right' }}>最新操作动向</th>
            </tr>
          </thead>
          <tbody>
            {processedWallets.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                  没有发现匹配的链上地址数据。请等待区块倒序扫描提取日志...
                </td>
              </tr>
            ) : (
              processedWallets.map(w => {
                const isExpanded = expandedAddress === w.address;
                return (
                  <React.Fragment key={w.address}>
                    {/* 表格数据行 */}
                    <tr 
                      onClick={() => toggleRow(w.address)}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)', 
                        cursor: 'pointer',
                        background: isExpanded ? 'hsla(188, 90%, 50%, 0.04)' : 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!isExpanded) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isExpanded) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={{ padding: '14px 12px', textAlign: 'center' }}>
                        {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--accent-cyan)' }} /> : <ChevronDown size={16} />}
                      </td>
                      <td style={{ padding: '14px 12px', fontFamily: 'var(--font-mono)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: 'var(--text-primary)', borderBottom: '1px dashed var(--text-muted)' }}>
                            {shortAddress(w.address)}
                          </span>
                          <button 
                            onClick={(e) => copyAddress(e, w.address)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            title="复制地址"
                          >
                            {copiedAddr === w.address ? <Check size={12} style={{ color: 'var(--accent-green)' }} /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        {getCategoryBadge(w.class)}
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {w.label}
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)', color: w.balance > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {w.balance.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--accent-cyan)', fontWeight: 500 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Info size={12} />
                          {w.satoSource}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                        {getRecentAction(w)}
                      </td>
                    </tr>

                    {/* 折叠区 (持仓线图与明细) */}
                    {isExpanded && (
                      <tr style={{ background: 'hsla(222, 40%, 4%, 0.4)' }}>
                        <td colSpan={7} style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', alignItems: 'start' }}>
                            
                            {/* 左：持仓变化线图 */}
                            <div>
                              <h5 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <TrendingUp size={14} style={{ color: 'var(--accent-cyan)' }} />
                                历史持仓随交易变动图 (SATO 曲线)
                              </h5>

                              {getChartData(w).length === 0 ? (
                                <div style={{ height: '150px', border: '1px dashed var(--border-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                  该地址目前未发生导致余额波动的成交记录
                                </div>
                              ) : (
                                <div style={{ width: '100%', height: '160px', marginTop: '10px' }}>
                                  <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={getChartData(w)} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                      <defs>
                                        <linearGradient id="userBalanceGlow" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="var(--accent-cyan)" stopOpacity={0.25}/>
                                          <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0}/>
                                        </linearGradient>
                                      </defs>
                                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                      <YAxis stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                      <Tooltip 
                                        contentStyle={{
                                          backgroundColor: 'var(--bg-secondary)',
                                          borderColor: 'var(--border-color)',
                                          borderRadius: '8px',
                                          color: 'var(--text-primary)',
                                          fontFamily: 'var(--font-sans)',
                                          fontSize: '0.7rem'
                                        }}
                                        formatter={(val) => [`${val} SATO`, '资产余额']}
                                      />
                                      <Area type="monotone" dataKey="balance" stroke="var(--accent-cyan)" strokeWidth={1.5} fillOpacity={1} fill="url(#userBalanceGlow)" />
                                    </AreaChart>
                                  </ResponsiveContainer>
                                </div>
                              )}
                            </div>

                            {/* 右：钱包来源分析与交易审计 */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.75rem' }}>
                              <h5 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                                钱包链上行为研判报告
                              </h5>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>首次活动高度：</span>
                                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>区块 #{w.firstSeenBlock}</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>交易活跃频次：</span>
                                  <span style={{ color: 'var(--text-secondary)' }}>曲线买入 {w.buyCount} 次 / 曲线卖出 {w.sellCount} 次</span>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>筹码来源渠道：</span>
                                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{w.satoSource}</span>
                                </div>
                                
                                {/* 拓扑链条 */}
                                {w.class === 'B' && (
                                  <div className="glass-panel" style={{ padding: '8px 12px', background: 'hsla(315, 95%, 55%, 0.03)', marginTop: '6px', borderLeft: '2px solid var(--accent-magenta)' }}>
                                    <div style={{ fontWeight: 'bold', color: 'var(--accent-magenta)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                      <Wallet size={12} /> 发现捆绑砸盘路径追踪：
                                    </div>
                                    <div style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                      <span className="badge badge-new" style={{ padding: '1px 3px', fontSize: '0.55rem' }}>源: {shortAddress(w.fundingSource || '0xf789...5cc')}</span>
                                      <span>➔</span>
                                      <span className="badge badge-b" style={{ padding: '1px 3px', fontSize: '0.55rem' }}>中转: 本钱包</span>
                                      <span>➔</span>
                                      <span className="badge badge-green" style={{ padding: '1px 3px', fontSize: '0.55rem' }}>成交: 联合曲线销毁</span>
                                    </div>
                                  </div>
                                )}

                                {w.class === 'A' && (
                                  <div className="glass-panel" style={{ padding: '8px 12px', background: 'hsla(188, 90%, 50%, 0.03)', marginTop: '6px', borderLeft: '2px solid var(--accent-cyan)' }}>
                                    <div style={{ fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                      <ShieldCheck size={12} /> 吸筹指征：
                                    </div>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>
                                      该地址交易为单一买入 Mint 且余额不断累加，符合庄家用大量子钱包（分号）分批吸筹建仓承接砸盘筹码的行为特征。
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
