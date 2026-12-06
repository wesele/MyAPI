/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/

export const NDT_CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/modern-translator/hnhnngghplcfebgajkhgbkjggomgnphc'

export const NDT_EDGE_STORE_URL =
  'https://microsoftedge.microsoft.com/addons/detail/modern-translator/gdjlgbaifgjpafbjbaeibedmgheldmff'

export const NDT_FIREFOX_STORE_URL =
  'https://addons.mozilla.org/en-US/firefox/addon/%E6%97%A0%E7%99%BB%E7%BF%BB%E8%AF%91/'

export const NDT_GITHUB_URL = 'https://github.com/wesele/ModernTranslator'

export type NdtShowcaseKey = 'classroom' | 'bilingual' | 'wordbook' | 'sponsor'

export interface NdtShowcaseScene {
  key: NdtShowcaseKey
  tabLabelKey: string
  tileTitleKey: string
  tileDescKey: string
  captionKey: string
  badgeKey?: string
  badgeTone?: 'new' | 'upgrade'
  cnImage: string
  enImage: string
}

export const NDT_SHOWCASE_SCENES: readonly NdtShowcaseScene[] = [
  {
    key: 'classroom',
    tabLabelKey: 'Classroom',
    tileTitleKey: 'Language Classroom',
    tileDescKey:
      'YouTube & Bilibili sentence replay with AI vocabulary flashcards',
    captionKey:
      'Jump & replay YouTube/Bilibili subtitles (< / >) with AI vocabulary flashcards',
    badgeKey: 'NEW',
    badgeTone: 'new',
    cnImage: '/ndt/cn-classroom.webp',
    enImage: '/ndt/en-classroom.webp',
  },
  {
    key: 'bilingual',
    tabLabelKey: 'Bilingual layout',
    tileTitleKey: 'Layout-safe engine',
    tileDescKey:
      'Spatial-budget placement & Ruby stacking keep navbars and buttons intact',
    captionKey:
      'Layout-preserving bilingual engine with Ruby dual-line stacking for buttons & navbars',
    badgeKey: 'v1.1',
    badgeTone: 'upgrade',
    cnImage: '/ndt/cn-bilingual.webp',
    enImage: '/ndt/en-bilingual.webp',
  },
  {
    key: 'wordbook',
    tabLabelKey: 'Anki wordbook',
    tileTitleKey: 'Wordbook · Anki',
    tileDescKey:
      'Save difficult words in one click and export TSV for Anki or Excel',
    captionKey:
      'Save tricky words from videos, review locally, and export TSV for Anki or Excel',
    badgeKey: 'NEW',
    badgeTone: 'new',
    cnImage: '/ndt/cn-wordbook.webp',
    enImage: '/ndt/en-wordbook.webp',
  },
  {
    key: 'sponsor',
    tabLabelKey: 'Free LLM',
    tileTitleKey: 'Streaming batch LLM',
    tileDescKey:
      'Fast & token-saving — pairs right out of the box with the free trial Key',
    captionKey:
      'Super-streaming LLM batching plus built-in Microsoft, Google, and custom OpenAI APIs',
    cnImage: '/ndt/cn-sponsor.webp',
    enImage: '/ndt/en-sponsor.webp',
  },
] as const
