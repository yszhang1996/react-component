import { useState, useCallback, useRef } from 'react';
import { VirtualList, VirtualListRef } from './components';
import './App.css';

interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

const generateData = (count: number, offset = 0): User[] => {
  const roles = ['开发者', '设计师', '产品经理', '测试工程师', '运维工程师'];
  return Array.from({ length: count }, (_, i) => {
    const id = offset + i + 1;
    return {
      id,
      name: `用户 ${id}`,
      email: `user${id}@example.com`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
      role: roles[id % roles.length],
    };
  });
};

function App() {
  const [data, setData] = useState<User[]>(() => generateData(100));
  const [loading, setLoading] = useState(false);
  const listRef = useRef<VirtualListRef>(null);

  const renderItem = useCallback((item: User) => {
    return (
      <div className="user-card">
        <img src={item.avatar} alt={item.name} className="user-avatar" loading="lazy" />
        <div className="user-info">
          <div className="user-name">{item.name}</div>
          <div className="user-email">{item.email}</div>
          <span className="user-role">{item.role}</span>
        </div>
      </div>
    );
  }, []);

  const handleReachEnd = useCallback(() => {
    if (loading || data.length >= 1000) return;
    setLoading(true);
    setTimeout(() => {
      setData(prev => [...prev, ...generateData(50, prev.length)]);
      setLoading(false);
    }, 500);
  }, [loading, data.length]);

  const handleScrollTo = (index: number) => {
    listRef.current?.scrollTo(index);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Virtual List 虚拟滚动列表</h1>
        <p>高性能渲染大量数据，仅渲染可视区域内容</p>
      </header>

      <main className="app-main">
        <div className="controls">
          <button onClick={() => handleScrollTo(0)} className="btn">
            滚动到顶部
          </button>
          <button onClick={() => handleScrollTo(50)} className="btn">
            滚动到第50项
          </button>
          <button onClick={() => listRef.current?.scrollToBottom()} className="btn">
            滚动到底部
          </button>
          <div className="stats">
            当前数据: {data.length} 条
          </div>
        </div>

        <VirtualList
          ref={listRef}
          data={data}
          itemHeight={80}
          renderItem={renderItem}
          containerHeight={500}
          overscan={5}
          onReachEnd={handleReachEnd}
          loading={loading}
          className="user-list"
        />

        <div className="features">
          <h2>组件特性</h2>
          <ul>
            <li>⚡ 高性能虚拟滚动 - 只渲染可视区域</li>
            <li>🎯 TypeScript 完整类型支持</li>
            <li>♿ 无障碍访问支持 (ARIA)</li>
            <li>📱 响应式设计</li>
            <li>🔄 无限滚动加载</li>
            <li>🎨 可自定义样式</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
