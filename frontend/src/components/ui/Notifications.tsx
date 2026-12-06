import { useEffect, useRef, useState } from 'react'
import { Toaster, useSonner, type ToasterProps } from 'sonner'

const MOBILE_QUERY = '(max-width: 600px)'
const VISIBLE_TOASTS = 4

const toastPalette = {
   '--border-radius': '12px',
   '--normal-bg': '#fafaf9',
   '--normal-border': '#d6d3d1',
   '--normal-text': '#292524',
   '--success-bg': '#f0fdfa',
   '--success-border': '#99f6e4',
   '--success-text': '#134e4a',
   '--info-bg': '#fafaf9',
   '--info-border': '#d6d3d1',
   '--info-text': '#292524',
   '--warning-bg': '#fffbeb',
   '--warning-border': '#fde68a',
   '--warning-text': '#78350f',
   '--error-bg': '#fff1f2',
   '--error-border': '#fecdd3',
   '--error-text': '#9f1239',
   fontFamily: 'inherit',
} as ToasterProps['style']

function useNotificationPosition(): 'top-center' | 'bottom-right' {
   const [position, setPosition] = useState<'top-center' | 'bottom-right'>(() =>
      window.matchMedia(MOBILE_QUERY).matches ? 'top-center' : 'bottom-right',
   )

   useEffect(() => {
      const media = window.matchMedia(MOBILE_QUERY)
      const update = () => setPosition(media.matches ? 'top-center' : 'bottom-right')
      update()
      media.addEventListener('change', update)
      return () => media.removeEventListener('change', update)
   }, [])

   return position
}

function placeAboveDialogs(host: HTMLDivElement) {
   const dialogOpen = document.querySelector('dialog[open]')
   if (host.matches(':popover-open')) {
      if (!dialogOpen) {
         return
      }
      host.hidePopover()
   }
   host.showPopover()
}

export function Notifications() {
   const position = useNotificationPosition()
   const hostRef = useRef<HTMLDivElement>(null)
   const { toasts } = useSonner()
   const frontToastId = toasts[0]?.id

   useEffect(() => {
      const host = hostRef.current
      if (!host) {
         return
      }

      placeAboveDialogs(host)

      const observer = new MutationObserver(() => {
         if (document.querySelector('dialog[open]')) {
            placeAboveDialogs(host)
         }
      })
      observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })

      return () => observer.disconnect()
   }, [])

   useEffect(() => {
      const host = hostRef.current
      if (!host || frontToastId === undefined) {
         return
      }
      placeAboveDialogs(host)
   }, [frontToastId])

   return (
      <div ref={hostRef} popover="manual" className="toast-host">
         <Toaster
            position={position}
            visibleToasts={VISIBLE_TOASTS}
            closeButton
            richColors
            theme="light"
            offset={16}
            mobileOffset={16}
            duration={5000}
            containerAriaLabel="Upozornenia"
            style={toastPalette}
            toastOptions={{ closeButtonAriaLabel: 'Zavrieť' }}
         />
      </div>
   )
}
