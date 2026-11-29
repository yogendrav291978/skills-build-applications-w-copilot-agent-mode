import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'error'; activities: Activity[]; error?: string }>({ status: 'loading', activities: [] });

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setState({ status: 'success', activities: data.activities }))
      .catch(() => setState({ status: 'error', activities: [], error: 'Unable to load activities' }));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        {state.status === 'loading' && <p role="status">Loading activities...</p>}
        {state.status === 'error' && <div role="alert" className="alert alert-danger">{state.error}</div>}
        {state.status === 'success' && state.activities.length === 0 && <p>No activities yet. Start logging your workouts!</p>}
        {state.status === 'success' && state.activities.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Minutes</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {state.activities.map((activity, index) => (
                <tr key={index}>
                  <td>{activity.type}</td>
                  <td>{activity.minutes}</td>
                  <td>{activity.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
