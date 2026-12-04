const headings = ['Notes', 'Feature Notes', 'Breaking Changes', 'Feature Additions', 'Feature Updates'];

export function renderReleaseNotes(commits, fallback, repository) {
  const entries = new Map(headings.map(heading => [heading, []]));
  for (const { hash, message } of commits) {
    let section;
    for (const line of message.split(/\r?\n/).slice(1)) {
      const heading = line.match(/^\s*(?:#{1,6}\s+|\*\*)?(Notes|Feature Notes|Breaking Changes|Feature Additions|Feature Updates)\s*:?\s*(?:\*\*)?\s*$/i);
      if (heading) {
        section = headings.find(label => label.toLowerCase() === heading[1].toLowerCase());
      } else if (/^\s*(?:#{1,6}\s+|[\w ]+:\s*$)/.test(line)) {
        section = undefined;
      } else if (section && line.trim()) {
        const text = line.trim().replace(/^[-*+]\s+/, '');
        entries.get(section).push(`- ${text} ([${hash.slice(0, 7)}](${repository}/commit/${hash}))`);
      }
    }
  }

  const groups = [...entries]
    .filter(([, lines]) => lines.length)
    .map(([heading, lines]) => `### ${heading}\n\n${lines.join('\n')}`);
  return [fallback.trim(), ...groups].filter(Boolean).join('\n\n') ||
    'No release notes are available.';
}
