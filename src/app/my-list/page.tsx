import type { Metadata } from 'next';
import { MyList } from '@/components/MyList';

export const metadata: Metadata = { title: 'My List' };

export default function MyListPage() {
  return (
    <main className="app-main">
      <div className="page-intro">
        <h1>My List</h1>
        <p className="result-count">Films you saved on this device.</p>
      </div>
      <MyList />
    </main>
  );
}
