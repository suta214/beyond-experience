/** Three.js-free part identifiers (safe to import from DOM sections). */
export const PART_KEYS = [
  'Enclosure',
  'Safe',
  'FrontPanel',
  'Topper',
  'Screen',
  'Keypad',
  'CardReader',
  'ReceiptPrinter',
  'CashDispenser',
  'CashCassettes',
  'Electronics',
  'Connectivity',
  'RearPanel',
] as const
export type PartKey = (typeof PART_KEYS)[number]

/** Parts that get an interactive hotspot in the exploded view. */
export const HOTSPOT_PARTS: PartKey[] = [
  'Screen',
  'Keypad',
  'CardReader',
  'ReceiptPrinter',
  'CashDispenser',
  'CashCassettes',
  'Electronics',
  'Connectivity',
]
