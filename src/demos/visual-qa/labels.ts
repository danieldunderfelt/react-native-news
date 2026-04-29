const PROMPT_LABEL_ALIASES: Record<string, string> = {
  audience: 'PERSON',
  audiences: 'PERSON',
  attendee: 'PERSON',
  attendees: 'PERSON',
  bottle: 'BOTTLE',
  bottles: 'BOTTLE',
  chair: 'CHAIR',
  chairs: 'CHAIR',
  computer: 'LAPTOP',
  computers: 'LAPTOP',
  cup: 'CUP',
  cups: 'CUP',
  laptop: 'LAPTOP',
  laptops: 'LAPTOP',
  member: 'PERSON',
  members: 'PERSON',
  notebook: 'BOOK',
  notebooks: 'BOOK',
  people: 'PERSON',
  person: 'PERSON',
  phone: 'CELL_PHONE',
  phones: 'CELL_PHONE',
  table: 'DINING_TABLE',
  tables: 'DINING_TABLE',
}

export function labelsFromPrompt(prompt: string) {
  const normalized = prompt.toLowerCase()
  const labels = new Set<string>()

  for (const [word, label] of Object.entries(PROMPT_LABEL_ALIASES)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(normalized)) {
      labels.add(label)
    }
  }

  return labels.size ? [...labels] : ['PERSON']
}

export function readableLabel(label: string) {
  return label
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function subjectKeyFor(
  label: string,
  bbox: { x1: number; y1: number; x2: number; y2: number },
  sourceKey: string,
) {
  const centerX = Math.round(((bbox.x1 + bbox.x2) / 2) * 10) / 10
  const centerY = Math.round(((bbox.y1 + bbox.y2) / 2) * 10) / 10
  const width = Math.round((bbox.x2 - bbox.x1) * 10) / 10
  const height = Math.round((bbox.y2 - bbox.y1) * 10) / 10

  return `${sourceKey}:${label}:${Math.round(centerX / 24)}:${Math.round(centerY / 24)}:${Math.round(width / 24)}:${Math.round(height / 24)}`
}

export function iou(
  a: { x1: number; y1: number; x2: number; y2: number },
  b: { x1: number; y1: number; x2: number; y2: number },
) {
  const x1 = Math.max(a.x1, b.x1)
  const y1 = Math.max(a.y1, b.y1)
  const x2 = Math.min(a.x2, b.x2)
  const y2 = Math.min(a.y2, b.y2)
  const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1)
  const areaA = Math.max(0, a.x2 - a.x1) * Math.max(0, a.y2 - a.y1)
  const areaB = Math.max(0, b.x2 - b.x1) * Math.max(0, b.y2 - b.y1)
  const union = areaA + areaB - intersection

  return union ? intersection / union : 0
}
