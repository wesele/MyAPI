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
import { ArrowUpRight, Download, Expand, Info } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Dialog } from '@/components/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

import { ChromeBrandIcon, EdgeBrandIcon, FirefoxBrandIcon } from './ndt-assets'
import {
  NDT_CHROME_STORE_URL,
  NDT_EDGE_STORE_URL,
  NDT_FIREFOX_STORE_URL,
  NDT_GITHUB_URL,
  NDT_SHOWCASE_SCENES,
  type NdtShowcaseKey,
} from './ndt-constants'

interface SharedExtensionArtifact {
  version: string
  filename: string
  download_url: string
}

interface SharedExtensionInfo extends SharedExtensionArtifact {
  firefox?: SharedExtensionArtifact
}

type GuideBrowser = 'chrome' | 'edge' | 'firefox'

const NDT_ICON_URL = '/ndt-icon.png'
const DEFAULT_NDT_FIREFOX_EXTENSION: SharedExtensionArtifact = {
  version: '1.1.1',
  filename: 'modern-translator-firefox-v1.1.1.zip',
  download_url: '/downloads/modern-translator-firefox-v1.1.1.zip',
}
const DEFAULT_NDT_EXTENSION: SharedExtensionInfo = {
  version: '1.1.1',
  filename: 'modern-translator-v1.1.1.zip',
  download_url: '/downloads/modern-translator-v1.1.1.zip',
  firefox: DEFAULT_NDT_FIREFOX_EXTENSION,
}

function isExtensionArtifact(value: unknown): value is SharedExtensionArtifact {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.version === 'string' &&
    record.version.trim().length > 0 &&
    typeof record.filename === 'string' &&
    record.filename.trim().length > 0 &&
    typeof record.download_url === 'string' &&
    record.download_url.trim().length > 0
  )
}

function BrowserInstallSteps(props: {
  browser: GuideBrowser
  artifact: SharedExtensionArtifact
}) {
  const { t } = useTranslation()
  const isFirefox = props.browser === 'firefox'
  const isChrome = props.browser === 'chrome'

  let pageLabel: string
  let extensionsUrl: string
  let copyAriaLabel: string
  let stepThreeText: string
  let stepFourText: string
  if (isFirefox) {
    pageLabel = t('Open the Firefox add-on debugging page in your address bar:')
    extensionsUrl = 'about:debugging#/runtime/this-firefox'
    copyAriaLabel = t('Copy Firefox debugging URL')
    stepThreeText = t('Click "Load Temporary Add-on..." on the page.')
    stepFourText = t(
      'Select manifest.json inside the extracted folder to finish installing (requires Firefox 140+).'
    )
  } else if (isChrome) {
    pageLabel = t('Open the Chrome extensions page in your address bar:')
    extensionsUrl = 'chrome://extensions/'
    copyAriaLabel = t('Copy Chrome extensions URL')
    stepThreeText = t(
      'Enable "Developer mode" in the top-right corner of the page.'
    )
    stepFourText = t(
      'Click "Load unpacked" and select the extracted folder to finish installing.'
    )
  } else {
    pageLabel = t(
      'Open the Microsoft Edge extensions page in your address bar:'
    )
    extensionsUrl = 'edge://extensions/'
    copyAriaLabel = t('Copy Edge extensions URL')
    stepThreeText = t('Enable "Developer mode" on the extensions page.')
    stepFourText = t(
      'Click "Load unpacked" and select the extracted folder to finish installing.'
    )
  }

  return (
    <ol className='space-y-3 text-sm leading-relaxed'>
      <li className='bg-muted/45 flex items-start gap-3 rounded-xl border px-3.5 py-2.5'>
        <span className='bg-primary text-primary-foreground mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-semibold'>
          1
        </span>
        <div className='min-w-0 flex-1 space-y-2'>
          <p>
            {t(
              'Download {{filename}} and extract it into a permanent folder (make sure manifest.json is directly inside that folder).',
              { filename: props.artifact.filename }
            )}
          </p>
          <div>
            <a
              href={props.artifact.download_url}
              download={props.artifact.filename}
              className={buttonVariants({ variant: 'default', size: 'sm' })}
            >
              <Download className='size-3.5' aria-hidden='true' />
              {t('Download {{filename}}', {
                filename: props.artifact.filename,
              })}
            </a>
          </div>
        </div>
      </li>
      <li className='bg-muted/45 flex items-start gap-3 rounded-xl border px-3.5 py-2.5'>
        <span className='bg-primary text-primary-foreground mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-semibold'>
          2
        </span>
        <div className='min-w-0 flex-1 space-y-1.5'>
          <p>{pageLabel}</p>
          <div className='flex flex-wrap items-center gap-2'>
            <code className='bg-background rounded-md border px-2 py-1 font-mono text-xs select-all'>
              {extensionsUrl}
            </code>
            <CopyButton
              value={extensionsUrl}
              variant='outline'
              size='sm'
              aria-label={copyAriaLabel}
            >
              {t('Copy')}
            </CopyButton>
          </div>
        </div>
      </li>
      <li className='bg-muted/45 flex items-start gap-3 rounded-xl border px-3.5 py-2.5'>
        <span className='bg-primary text-primary-foreground mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-semibold'>
          3
        </span>
        <p>{stepThreeText}</p>
      </li>
      <li className='bg-muted/45 flex items-start gap-3 rounded-xl border px-3.5 py-2.5'>
        <span className='bg-primary text-primary-foreground mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-semibold'>
          4
        </span>
        <p>{stepFourText}</p>
      </li>
    </ol>
  )
}

export function FeaturedRecommendation(props: { className?: string }) {
  const { t, i18n } = useTranslation()
  const titleId = useId()
  const tablistId = useId()
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideBrowser, setGuideBrowser] = useState<GuideBrowser>('chrome')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeSceneKey, setActiveSceneKey] =
    useState<NdtShowcaseKey>('classroom')
  const [extInfo, setExtInfo] = useState<SharedExtensionInfo>(
    DEFAULT_NDT_EXTENSION
  )

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/shared/extension/latest', {
      cache: 'no-store',
      headers: { 'X-Shared-Portal': '1' },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const data: unknown = payload?.data
        if (payload?.success && isExtensionArtifact(data)) {
          const rawFirefox = (data as { firefox?: unknown }).firefox
          const firefoxData = isExtensionArtifact(rawFirefox)
            ? {
                version: rawFirefox.version.trim(),
                filename: rawFirefox.filename.trim(),
                download_url: rawFirefox.download_url.trim(),
              }
            : DEFAULT_NDT_FIREFOX_EXTENSION
          setExtInfo({
            version: data.version.trim(),
            filename: data.filename.trim(),
            download_url: data.download_url.trim(),
            firefox: firefoxData,
          })
        }
      })
      .catch(() => {
        // Keep the built-in default when the endpoint is unavailable.
      })
    return () => controller.abort()
  }, [])

  const firefoxArtifact = extInfo.firefox ?? DEFAULT_NDT_FIREFOX_EXTENSION

  const language = (i18n.resolvedLanguage || i18n.language || '').toLowerCase()
  const isChinese = language.startsWith('zh')
  const activeScene =
    NDT_SHOWCASE_SCENES.find((scene) => scene.key === activeSceneKey) ??
    NDT_SHOWCASE_SCENES[0]
  const activeImageSrc = isChinese ? activeScene.cnImage : activeScene.enImage

  return (
    <>
      <Card
        role='region'
        aria-labelledby={titleId}
        className={cn(
          'border-border/70 relative flex flex-col justify-between overflow-hidden rounded-3xl py-6',
          props.className
        )}
      >
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500'
        />

        <CardHeader className='gap-3 px-5 sm:px-6'>
          <div className='flex items-center justify-between gap-2'>
            <div className='flex flex-wrap items-center gap-1.5'>
              <span
                id={titleId}
                className='inline-flex items-center gap-1.5 rounded-full bg-orange-500/12 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:text-orange-300'
              >
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full bg-orange-500'
                />
                {t('Featured recommendation')}
              </span>
              <Badge variant='secondary' className='font-mono text-[11px]'>
                v{extInfo.version}
              </Badge>
            </div>
            <a
              href={NDT_GITHUB_URL}
              target='_blank'
              rel='noreferrer'
              className='text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors'
            >
              <span>GitHub</span>
              <ArrowUpRight className='size-3.5' aria-hidden='true' />
            </a>
          </div>

          <div className='flex items-center gap-3.5'>
            <img
              src={NDT_ICON_URL}
              alt=''
              aria-hidden='true'
              width={48}
              height={48}
              className='border-border/60 size-12 shrink-0 rounded-2xl border shadow-xs'
            />
            <div className='min-w-0 flex-1'>
              <CardTitle className='text-xl font-bold tracking-tight sm:text-2xl'>
                {t('Modern Translator')}
              </CardTitle>
              <p className='mt-0.5 truncate text-xs font-medium whitespace-nowrap text-orange-600 dark:text-orange-400'>
                {t('Clean bilingual layout · Learn from videos')}
              </p>
            </div>
          </div>

          <div className='text-muted-foreground flex flex-nowrap items-center gap-1.5 overflow-x-auto text-xs'>
            <span className='border-border/70 bg-muted/45 rounded-md border px-2 py-0.5 whitespace-nowrap'>
              {t('Free & Open Source')}
            </span>
            <span className='border-border/70 bg-muted/45 rounded-md border px-2 py-0.5 whitespace-nowrap'>
              {t('No Ads · No Login')}
            </span>
            <span className='border-border/70 bg-muted/45 rounded-md border px-2 py-0.5 whitespace-nowrap'>
              {t('Local-Only')}
            </span>
          </div>
        </CardHeader>

        <CardContent className='flex flex-1 flex-col gap-4 px-5 sm:px-6'>
          {/* Interactive v1.1 visual showcase with minimal underline tabs */}
          <div className='space-y-2.5'>
            <div
              role='tablist'
              aria-label={t('Feature preview')}
              className='border-border/70 grid grid-cols-4 border-b'
            >
              {NDT_SHOWCASE_SCENES.map((scene) => {
                const isActive = scene.key === activeScene.key
                return (
                  <button
                    key={scene.key}
                    id={`${tablistId}-tab-${scene.key}`}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    aria-controls={`${tablistId}-panel`}
                    onClick={() => setActiveSceneKey(scene.key)}
                    className={cn(
                      'relative cursor-pointer truncate px-1 py-2 text-center text-xs transition-colors',
                      isActive
                        ? 'text-foreground font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t(scene.tabLabelKey)}
                    {isActive && (
                      <span
                        aria-hidden='true'
                        className='absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-orange-500'
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div
              id={`${tablistId}-panel`}
              role='tabpanel'
              aria-labelledby={`${tablistId}-tab-${activeScene.key}`}
              className='space-y-2'
            >
              <button
                type='button'
                onClick={() => setLightboxOpen(true)}
                aria-label={t('View full-size preview')}
                className='border-border/70 bg-muted/30 group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border text-left focus-visible:ring-2 focus-visible:outline-none'
              >
                <img
                  src={activeImageSrc}
                  alt={t(activeScene.tileTitleKey)}
                  loading='eager'
                  decoding='async'
                  className='size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]'
                />
                <span className='bg-background/85 text-foreground border-border/70 absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium opacity-0 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
                  <Expand className='size-3' aria-hidden='true' />
                  {t('Expand')}
                </span>
              </button>
              <div className='text-muted-foreground flex items-center justify-between gap-2 px-0.5 text-xs'>
                <span className='truncate'>{t(activeScene.captionKey)}</span>
                <button
                  type='button'
                  onClick={() => setLightboxOpen(true)}
                  className='text-primary shrink-0 cursor-pointer font-medium hover:underline'
                >
                  {t('Expand')}
                </button>
              </div>
            </div>
          </div>

          {/* Official Browser Stores (transparent default, hover tint) + Fallback Offline Bar */}
          <div className='border-border/70 mt-auto space-y-2.5 border-t pt-3.5'>
            <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
              <a
                href={NDT_CHROME_STORE_URL}
                target='_blank'
                rel='noreferrer'
                className='border-border/80 group flex items-center gap-2.5 rounded-2xl border bg-transparent px-3 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#4285F4]/45 hover:bg-[#4285F4]/[0.08] dark:hover:bg-[#4285F4]/[0.14]'
              >
                <ChromeBrandIcon className='size-7 shrink-0' />
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center justify-between gap-1'>
                    <span className='truncate text-xs font-semibold sm:text-sm'>
                      {t('Chrome Web Store')}
                    </span>
                    <ArrowUpRight
                      className='text-muted-foreground size-3.5 shrink-0 opacity-50 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                      aria-hidden='true'
                    />
                  </div>
                  <p className='text-muted-foreground truncate text-xs'>
                    {t('Official auto-update')}
                  </p>
                </div>
              </a>

              <a
                href={NDT_EDGE_STORE_URL}
                target='_blank'
                rel='noreferrer'
                className='border-border/80 group flex items-center gap-2.5 rounded-2xl border bg-transparent px-3 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0078D4]/45 hover:bg-[#0078D4]/[0.08] dark:hover:bg-[#0078D4]/[0.14]'
              >
                <EdgeBrandIcon className='size-7 shrink-0' />
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center justify-between gap-1'>
                    <span className='truncate text-xs font-semibold sm:text-sm'>
                      {t('Edge Add-ons')}
                    </span>
                    <ArrowUpRight
                      className='text-muted-foreground size-3.5 shrink-0 opacity-50 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                      aria-hidden='true'
                    />
                  </div>
                  <p className='text-muted-foreground truncate text-xs'>
                    {t('Official auto-update')}
                  </p>
                </div>
              </a>

              <a
                href={NDT_FIREFOX_STORE_URL}
                target='_blank'
                rel='noreferrer'
                className='border-border/80 group flex items-center gap-2.5 rounded-2xl border bg-transparent px-3 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#FF7139]/45 hover:bg-[#FF7139]/[0.08] sm:col-span-2 dark:hover:bg-[#FF7139]/[0.14]'
              >
                <FirefoxBrandIcon className='size-7 shrink-0' />
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center justify-between gap-1'>
                    <span className='truncate text-xs font-semibold sm:text-sm'>
                      {t('Firefox Add-ons')}
                    </span>
                    <ArrowUpRight
                      className='text-muted-foreground size-3.5 shrink-0 opacity-50 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                      aria-hidden='true'
                    />
                  </div>
                  <p className='text-muted-foreground truncate text-xs'>
                    {t('Official auto-update')}
                  </p>
                </div>
              </a>
            </div>

            <div className='border-border/70 bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs'>
              <span className='text-muted-foreground'>
                {t(
                  "Can't access the store or using another compatible browser?"
                )}
              </span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setGuideOpen(true)}
                className='border-primary/25 bg-background text-primary hover:bg-primary/5 hover:text-primary h-auto gap-1.5 px-2.5 py-1 text-xs font-medium'
              >
                <Download className='size-3.5' aria-hidden='true' />
                {t('Offline package (.zip)')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lightbox preview dialog */}
      <Dialog
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        title={t(activeScene.tileTitleKey)}
        description={t(activeScene.captionKey)}
        contentClassName='sm:max-w-4xl'
        footer={
          <Button type='button' onClick={() => setLightboxOpen(false)}>
            {t('Close')}
          </Button>
        }
      >
        <div className='border-border/70 bg-muted/30 overflow-hidden rounded-xl border'>
          <img
            src={activeImageSrc}
            alt={t(activeScene.tileTitleKey)}
            className='block w-full'
          />
        </div>
      </Dialog>

      {/* Offline installation guide dialog */}
      <Dialog
        open={guideOpen}
        onOpenChange={setGuideOpen}
        title={t('Install Modern Translator')}
        description={t(
          'Download the offline package for your browser and follow the steps below to install it.'
        )}
        contentClassName='sm:max-w-xl'
        footer={
          <Button type='button' onClick={() => setGuideOpen(false)}>
            {t('Close')}
          </Button>
        }
      >
        <Tabs
          value={guideBrowser}
          onValueChange={(value) => {
            if (value === 'chrome' || value === 'edge' || value === 'firefox') {
              setGuideBrowser(value)
            }
          }}
          className='gap-4'
        >
          <TabsList>
            <TabsTrigger value='chrome'>Chrome</TabsTrigger>
            <TabsTrigger value='edge'>Microsoft Edge</TabsTrigger>
            <TabsTrigger value='firefox'>Firefox</TabsTrigger>
          </TabsList>
          <TabsContent value='chrome'>
            <BrowserInstallSteps browser='chrome' artifact={extInfo} />
          </TabsContent>
          <TabsContent value='edge'>
            <BrowserInstallSteps browser='edge' artifact={extInfo} />
          </TabsContent>
          <TabsContent value='firefox'>
            <BrowserInstallSteps browser='firefox' artifact={firefoxArtifact} />
          </TabsContent>
        </Tabs>
        <Alert className='mt-4'>
          <Info className='size-4' aria-hidden='true' />
          <AlertDescription>
            {guideBrowser === 'firefox'
              ? t(
                  'Temporary add-ons stay active until Firefox closes; reload manifest.json after restarting Firefox. Once installed, you can pin the icon to your toolbar and use the built-in free translation service or your own API Key.'
                )
              : t(
                  'Keep the extracted folder on disk after installation; deleting or moving it will disable the extension. Once installed, you can pin the icon to your toolbar and use the built-in free translation service or your own API Key.'
                )}
          </AlertDescription>
        </Alert>
      </Dialog>
    </>
  )
}
