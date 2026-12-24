import { useCallback } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type Team = {
  name: string;
  mascot: string;
  members: string[];
};

export default function Teams() {
  const loadTeams = useCallback(
    () => getJson<{ teams: Team[] }>('/api/teams'),
    [],
  );
  const { data, error, loading } = useApiData(loadTeams);
  const teams = data?.teams ?? [];

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={loading}
      error={error}
      empty={teams.length === 0}
      emptyText="No teams available."
    >
      <ul className="list-group">
        {teams.map((team, index) => (
          <li className="list-group-item" key={`${team.name}-${index}`}>
            {team.name} — mascot {team.mascot} — {team.members.length} members
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
