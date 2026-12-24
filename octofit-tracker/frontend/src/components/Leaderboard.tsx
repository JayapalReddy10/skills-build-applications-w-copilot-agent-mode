import { useCallback } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const loadLeaderboard = useCallback(
    () => getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard'),
    [],
  );
  const { data, error, loading } = useApiData(loadLeaderboard);
  const leaderboard = data?.leaderboard ?? [];

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      loading={loading}
      error={error}
      empty={leaderboard.length === 0}
      emptyText="No leaderboard rankings available."
    >
      <ol className="list-group list-group-numbered">
        {leaderboard.map((entry) => (
          <li className="list-group-item" key={`${entry.rank}-${entry.teamName}`}>
            {entry.teamName}: {entry.totalPoints} points
          </li>
        ))}
      </ol>
    </CapabilityCard>
  );
}
