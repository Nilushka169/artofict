/**
 * Compare two student index numbers in natural increasing order (e.g. NP1001 < NP4821).
 */
export function compareIndexNo(a = '', b = '') {
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}
