import { createContext, useContext } from 'react'
import en, { type Dictionary } from './en'

export type Lang = 'en' | 'fr'

export interface I18nValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Dictionary
}

export const I18nContext = createContext<I18nValue>({ lang: 'en', setLang: () => {}, t: en })

export const useI18n = () => useContext(I18nContext)

/** Split a "line one\nline two" heading into lines. */
export const lines = (s: string) => s.split('\n')
