// Displays only "Accepted" or "Failed" — no granular Wrong Answer / Runtime Error text
export function formatVerdict(verdict) {
  return verdict === 'ACCEPTED' ? 'Accepted' : 'Failed'
}
