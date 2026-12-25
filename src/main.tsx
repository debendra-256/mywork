import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './app/App'
import './styles.css'
import './landing/landing.css'
import './theme/themes.css'
import './tools/sidebar/sidebarLayout.css'
import './app/socialFollowPopup.css'
import { applyCachedTheme, ensureSiteTheme } from './theme/siteTheme'
import { ensureSidebarSettings } from './tools/sidebar/sidebarSettings'
import { ensureTeleprompterOverlay } from './tools/screen-recorder/teleprompterBootstrap'
import { ensureCameraOverlay } from './tools/screen-recorder/cameraBootstrap'

applyCachedTheme()
void ensureSiteTheme()
void ensureSidebarSettings()
ensureTeleprompterOverlay()
ensureCameraOverlay()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter><App /></BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>,
)
