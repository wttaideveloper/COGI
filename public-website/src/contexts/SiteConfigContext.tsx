import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { applyTheme, defaultSiteConfig, fetchSiteConfig, fetchSiteConfigFileOnly, type SiteConfig } from '@/lib/siteConfig'

const SiteConfigContext = createContext<SiteConfig>(defaultSiteConfig)
const SiteReadyContext = createContext(false)
const PUBLISH_CHANNEL = 'cogi-cms-publish'

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(defaultSiteConfig)
  const [ready, setReady] = useState(false)
  const queryClient = useQueryClient()

  useEffect(() => {
    let active = true
    let loading = false

    async function load(invalidateContent = false) {
      if (loading) return
      loading = true
      try {
      const next = await fetchSiteConfig()
      if (!active) return
      setConfig(next)
      applyTheme(next.theme, next)
      setReady(true)
      if (invalidateContent) void queryClient.invalidateQueries()
      } catch {
        // Keep the last usable configuration if a refresh fails.
      } finally {
        loading = false
        if (active) setReady(true)
      }
    }

    // The CMS can take several seconds to answer, so show the page from the bundled
    // site-config.json first and switch to the CMS version when it arrives.
    let fullLoaded = false
    void fetchSiteConfigFileOnly().then(fast => {
      if (!active || fullLoaded || !fast) return
      setConfig(fast)
      applyTheme(fast.theme, fast)
      setReady(true)
    })
    void load(true).finally(() => {
      fullLoaded = true
      if (active) setReady(true)
    })

    const onFocus = () => { void load(true) }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load(true)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'cogi_cms_published_at') void load(true)
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('storage', onStorage)

    let channel: BroadcastChannel | null = null
    try {
      channel = new BroadcastChannel(PUBLISH_CHANNEL)
      channel.onmessage = () => { void load(true) }
    } catch {
      channel = null
    }

    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true)
    }, 8000)

    return () => {
      active = false
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('storage', onStorage)
      channel?.close()
      window.clearInterval(poll)
    }
  }, [queryClient])

  return (
    <SiteConfigContext.Provider value={config}>
      <SiteReadyContext.Provider value={ready}>{children}</SiteReadyContext.Provider>
    </SiteConfigContext.Provider>
  )
}

export function useSiteConfig() {
  return useContext(SiteConfigContext)
}

export function useSiteReady() {
  return useContext(SiteReadyContext)
}
