/** The BFF forwards each API under `/api/<route>/`. */
export const apiSettings = {
  routes: { donation: 'donation', reporting: 'reporting' },
} as const

export type ApiRoute = (typeof apiSettings.routes)[keyof typeof apiSettings.routes]
