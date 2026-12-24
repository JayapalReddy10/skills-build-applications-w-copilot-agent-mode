import { useCallback } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const userEmail = encodeURIComponent('mona@example.com');
  const loadSuggestions = useCallback(
    () => getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${userEmail}`,
    ),
    [userEmail],
  );
  const { data, error, loading } = useApiData(loadSuggestions);
  const suggestions = data?.suggestions ?? [];

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={loading}
      error={error}
      empty={suggestions.length === 0}
      emptyText="No workout suggestions available."
    >
      <ul className="list-group">
        {suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={`${suggestion.title}-${index}`}>
            <strong>{suggestion.title}</strong>
            <p className="mb-0">{suggestion.reason}</p>
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
