import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'error'; teams: Team[]; error?: string }>({ status: 'loading', teams: [] });

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setState({ status: 'success', teams: data.teams }))
      .catch(() => setState({ status: 'error', teams: [], error: 'Unable to load teams' }));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        {state.status === 'loading' && <p role="status">Loading teams...</p>}
        {state.status === 'error' && <div role="alert" className="alert alert-danger">{state.error}</div>}
        {state.status === 'success' && state.teams.length === 0 && <p>No teams yet. Create a team to get started!</p>}
        {state.status === 'success' && state.teams.length > 0 && (
          <div className="list-group">
            {state.teams.map((team, index) => (
              <div key={index} className="list-group-item">
                <h3 className="h6 mb-2">{team.name}</h3>
                <p className="mb-0 small text-muted">{team.members.length} members</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
