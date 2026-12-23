import { useCallback } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const loadActivities = useCallback(
    () => getJson<{ activities: Activity[] }>('/api/activities'),
    [],
  );
  const { data, error, loading } = useApiData(loadActivities);
  const activities = data?.activities ?? [];

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loading={loading}
      error={error}
      empty={activities.length === 0}
      emptyText="No activities available."
    >
      <ul className="list-group">
        {activities.map((activity, index) => (
          <li className="list-group-item" key={`${activity.type}-${index}`}>
            {activity.type} — {activity.minutes} minutes — {activity.points} points
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
