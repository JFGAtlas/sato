import React, { useState } from 'react';
import { Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { shortAddress } from '../services/blockchain';

export default function LiveFeed({ transactions, onSelectAddress, wallets }) {
  const [filterClass, setFilterClass] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // 交易过滤
  const filteredTxs = transactions.filter(tx => {
    // 找出本交易所关联的钱包归类
    const fromWallet = wallets.find(w => w.address === tx.from);
    const toWallet = wallets.find(w => w.address === tx.to);
    const txClass = (fromWallet && fromWallet.class) || (toWallet && toWallet.class) || 'general';

    const matchesClass = filterClass === 'all' || txClass === filterClass;
    const matchesSearch = searchQuery === '' || 
      tx.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.hash.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const getBadge = (tx, targetAddress) => {
    // 查找特定地址的画像分类
    const wallet = wallets.find(w => w.address === targetAddress);
    if (!wallet) return <span className="badge badge-new">常规持仓</span>;

    switch (wallet.class) {
      case 'A':
        return <span className="badge badge-a">A类: 庄家吸筹</span>;
      case 'B':
        return <span className="badge badge-b">B类: 捆绑砸盘</span>;
      case 'swing':
        return <span className="badge badge-swing">波段账户</span>;
      default:
        return <span className="badge badge-new">常规持仓</span>;
    }
  };

  const getTxTypeElement = (tx) => {
    if (tx.isBuy) {
      return (
        <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
          <ArrowUpRight size={14} /> 曲线买入 (Mint)
        </span>
      );
    }
    if (tx.isSell) {
      return (
        <span style={{ color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
          <ArrowDownRight size={14} /> 曲线抛售 (Burn)
        </span>
      );
    }
    return (
      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
        P2P 转移
      </span>
    );
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', margin: '0 16px 16px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <h3 className="card-title" style={{ margin: 0, border: 'none', padding: 0 }}>
          链上实时交易流水
        </h3>
        
        {/* 搜索 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="glass-input" 
            placeholder="搜索地址 / 交易哈希..."
            style={{ paddingLeft: '30px', width: '220px', fontSize: '0.75rem' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 分类过滤器 */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <button 
          className={`glass-btn ${filterClass === 'all' ? 'primary' : ''}`} 
          style={{ padding: '4px 10px', fontSize: '0.65rem' }}
          onClick={() => setFilterClass('all')}
        >
          全部交易
        </button>
        <button 
          className={`glass-btn ${filterClass === 'A' ? 'primary' : ''}`} 
          style={{ padding: '4px 10px', fontSize: '0.65rem' }}
          onClick={() => setFilterClass('A')}
        >
          A类钱包 (庄家分号吸筹)
        </button>
        <button 
          className={`glass-btn ${filterClass === 'B' ? 'primary' : ''}`} 
          style={{ padding: '4px 10px', fontSize: '0.65rem' }}
          onClick={() => setFilterClass('B')}
        >
          B类钱包 (捆绑砸盘)
        </button>
        <button 
          className={`glass-btn ${filterClass === 'swing' ? 'primary' : ''}`} 
          style={{ padding: '4px 10px', fontSize: '0.65rem' }}
          onClick={() => setFilterClass('swing')}
        >
          波段交易者
        </button>
      </div>

      {/* 交易表格列表 */}
      <div style={{ flex: 1, overflowY: 'auto', maxHeight: '450px' }}>
        {filteredTxs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            未找到匹配的交易数据。正在等待以太坊日志载入...
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '8px 4px' }}>区块</th>
                <th style={{ padding: '8px 4px' }}>类型</th>
                <th style={{ padding: '8px 4px' }}>钱包交互方</th>
                <th style={{ padding: '8px 4px', textAlign: 'right' }}>数量 (SATO)</th>
                <th style={{ padding: '8px 4px', textAlign: 'right' }}>价值 (ETH)</th>
                <th style={{ padding: '8px 4px', textAlign: 'center' }}>地址研判分类</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxs.map((tx, idx) => {
                const targetAddress = tx.isBuy ? tx.to : tx.from;
                const isBuy = tx.isBuy;

                return (
                  <tr 
                    key={tx.hash || idx} 
                    style={{ 
                      borderBottom: '1px solid var(--border-color)', 
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onClick={() => onSelectAddress(targetAddress)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '10px 4px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                      #{tx.block}
                    </td>
                    <td style={{ padding: '10px 4px' }}>
                      {getTxTypeElement(tx)}
                    </td>
                    <td style={{ padding: '10px 4px', fontFamily: 'var(--font-mono)' }}>
                      <span 
                        style={{ color: 'var(--text-primary)', borderBottom: '1px dashed var(--text-muted)' }}
                        title="点击展开钱包画像"
                      >
                        {shortAddress(targetAddress)}
                      </span>
                    </td>
                    <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 600, color: isBuy ? 'var(--accent-green)' : 'var(--accent-magenta)' }}>
                      {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                    </td>
                    <td style={{ padding: '10px 4px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                      {tx.ethValue.toFixed(4)}
                    </td>
                    <td style={{ padding: '10px 4px', textAlign: 'center' }}>
                      {getBadge(tx, targetAddress)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
