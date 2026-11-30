import { useMemo } from 'react';
import { mascotGraphic, type MascotPose } from '../data/adventImages';
import { DEFAULT_MASCOT_AGE, mascotAgeForTeam } from '../domain/mascot';
import { getTeamMembers } from '../domain/selectors';
import { useBingo } from './BingoProvider';

/**
 * Tomten för det lag som visas (för en coach: det valda laget). Före inloggningen
 * finns inget lag, då visas den klassiska tomten.
 */
export function useMascot(pose: MascotPose): string | null {
  const { db, selectedTeamId } = useBingo();
  return useMemo(() => {
    const age = selectedTeamId ? mascotAgeForTeam(getTeamMembers(db, selectedTeamId)) : DEFAULT_MASCOT_AGE;
    return mascotGraphic(pose, age);
  }, [db, selectedTeamId, pose]);
}
