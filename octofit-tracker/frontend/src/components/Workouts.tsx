import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const userEmail = encodeURIComponent('mona@example.com');
  const { data, error, loading } = useApiData<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${userEmail}`,
  );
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
