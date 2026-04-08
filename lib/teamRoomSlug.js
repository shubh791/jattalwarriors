/**
 * Maps a Team.name like "Team Gourav" to chat room slug "team-gourav"
 * (avoids double prefix "team-team-gourav").
 */
export function expectedTeamRoomFromTeamName(teamName) {
  if (!teamName || typeof teamName !== 'string') return '';
  let slug = teamName.toLowerCase().trim().replace(/\s+/g, '-');
  if (slug.startsWith('team-')) slug = slug.slice('team-'.length);
  return slug ? `team-${slug}` : '';
}
