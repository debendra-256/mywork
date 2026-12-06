export function isValidAdminSession(request: any, env?: Record<string, string | undefined>): boolean
export function hasBloggerAuthorization(request: any): Promise<boolean>
export default function handler(request: any, response: any, env?: Record<string, string | undefined>): Promise<unknown>
