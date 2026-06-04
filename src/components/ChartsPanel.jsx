import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';

export default function ChartsPanel({ priceHistory, walletDistribution }) {
  
  // 价格趋势图的自定义悬浮提示
  const CustomPriceTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="tooltip-custom" style={{ padding: '8px 12px', fontSize: '0.75rem' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>时间: {payload[0].payload.time}</p>
          <p style={{ margin: '4px 0 0 0', fontWeight: 'bold', color: 'var(--accent-green)' }}>
            价格: {payload[0].value.toFixed(8)} ETH
          </p>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            交易额: {payload[0].payload.volume.toFixed(0)} SATO
          </p>
        </div>
      );
    }
    return null;
  };

  // 持仓占比数据映射 (百分比)
  const pieData = [
    { name: 'A类钱包: 庄家分号吸筹', value: walletDistribution.A, color: 'hsl(188, 90%, 50%)' },
    { name: 'B类钱包: 砸盘释放地址', value: walletDistribution.B, color: 'hsl(315, 95%, 55%)' },
    { name: '波段地址: 高抛低吸账号', value: walletDistribution.swing, color: 'hsl(45, 100%, 50%)' },
    { name: '非分类大户 / Hook锁定流动性', value: walletDistribution.other, color: 'hsl(142, 76%, 45%)' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', margin: '0 16px 16px 16px' }}>
      
      {/* 1. SATO 联合曲线交易价格趋势图 */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 className="card-title" style={{ margin: 0 }}>
          <TrendingUp size={16} style={{ color: 'var(--accent-green)' }} />
          SATO 联合曲线成交单价 (ETH)
        </h3>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '-8px', marginBottom: '8px' }}>
          由以太坊主网 Uniswap V4 Hook 联合曲线成交区块计算得出。
        </p>

        <div style={{ width: '100%', height: '240px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={priceHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-green)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--accent-green)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="var(--text-muted)" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
              />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={10} 
                domain={['auto', 'auto']}
                tickLine={false} 
                axisLine={false}
                tickFormatter={(v) => v.toFixed(6)}
              />
              <Tooltip content={<CustomPriceTooltip />} />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="var(--accent-green)" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorPrice)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. SATO 链上持仓结构占比 */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 className="card-title" style={{ margin: 0 }}>
          <PieIcon size={16} style={{ color: 'var(--accent-cyan)' }} />
          SATO 链上钱包持仓分布结构
        </h3>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '-8px', marginBottom: '8px' }}>
          对当前已分析归纳钱包的持仓分布统计。
        </p>

        <div style={{ display: 'flex', alignItems: 'center', height: '240px', justifyContent: 'space-around', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ width: '120px', height: '120px', minWidth: '120px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={58}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value.toFixed(2)}M SATO`, '持有量']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-secondary)',
                    borderColor: 'var(--border-color)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.75rem'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          {/* 图例列表 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '150px' }}>
            {pieData.map((entry, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: entry.color }}></span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {entry.name}
                  </span>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '14px', fontFamily: 'var(--font-mono)' }}>
                  {entry.value.toFixed(2)}M SATO ({((entry.value / 21) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
