import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'error'; suggestions: Suggestion[]; error?: string }>({ status: 'loading', suggestions: [] });

  useEffect(() => {
    const userEmail = 'mona@example.com';
    getJson<{ suggestions: Suggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then((data) => setState({ status: 'success', suggestions: data.suggestions }))
      .catch(() => setState({ status: 'error', suggestions: [], error: 'Unable to load workout suggestions' }));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {state.status === 'loading' && <p role="status">Loading suggestions...</p>}
        {state.status === 'error' && <div role="alert" className="alert alert-danger">{state.error}</div>}
        {state.status === 'success' && state.suggestions.length === 0 && <p>No workout suggestions available at this time.</p>}
        {state.status === 'success' && state.suggestions.length > 0 && (
          <div className="list-group">
            {state.suggestions.map((suggestion, index) => (
              <div key={index} className="list-group-item">
                <h3 className="h6 mb-2">{suggestion.title}</h3>
                <p className="mb-0 small text-muted">{suggestion.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
