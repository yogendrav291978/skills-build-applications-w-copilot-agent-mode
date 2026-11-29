import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'error'; leaderboard: LeaderboardEntry[]; error?: string }>({ status: 'loading', leaderboard: [] });

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setState({ status: 'success', leaderboard: data.leaderboard }))
      .catch(() => setState({ status: 'error', leaderboard: [], error: 'Unable to load leaderboard' }));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        {state.status === 'loading' && <p role="status">Loading leaderboard...</p>}
        {state.status === 'error' && <div role="alert" className="alert alert-danger">{state.error}</div>}
        {state.status === 'success' && state.leaderboard.length === 0 && <p>No rankings yet. Teams need activities to appear here.</p>}
        {state.status === 'success' && state.leaderboard.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Team</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {state.leaderboard.map((entry) => (
                <tr key={entry.rank}>
                  <td>{entry.rank}</td>
                  <td>{entry.teamName}</td>
                  <td>{entry.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
