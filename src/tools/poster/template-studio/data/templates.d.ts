export const TEMPLATES: ReadonlyArray<{ id: string; category?: string; title?: string }>
export const CATEGORY_COUNTS: Record<string, number>
export function getTemplate(id: string): unknown
export function docFromTemplate(id: string, options?: unknown): unknown
