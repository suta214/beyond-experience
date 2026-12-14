/** Navigation map. `group` lets several story sections light up one nav item. */
export const NAV_ITEMS = [
  { id: 'home', key: 'home', sections: ['home'] },
  { id: 'solutions', key: 'solutions', sections: ['solutions'] },
  { id: 'technology', key: 'technology', sections: ['technology', 'ecosystem', 'control'] },
  { id: 'intelligence', key: 'intelligence', sections: ['intelligence'] },
  { id: 'about', key: 'about', sections: ['about'] },
  { id: 'contact', key: 'contact', sections: ['contact'] },
] as const

export type NavKey = (typeof NAV_ITEMS)[number]['key']
