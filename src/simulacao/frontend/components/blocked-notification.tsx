'use client'

import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, Clock } from 'lucide-react'

interface BlockedNotificationProps {
  onClose?: () => void
}

interface BlockedEventDetail {
  message: string
  blockedUntil?: string
}

export function BlockedNotification({ onClose }: BlockedNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [message, setMessage] = useState('')
  const [blockedUntil, setBlockedUntil] = useState<string | null>(null)

  useEffect(() => {
    const handleBlockedNotification = (event: Event) => {
      const customEvent = event as CustomEvent<BlockedEventDetail>
      setMessage(customEvent.detail.message)
      setBlockedUntil(customEvent.detail.blockedUntil || null)
      setIsVisible(true)

      // Auto-hide após 10 segundos
      const timer = setTimeout(() => {
        setIsVisible(false)
      }, 10000)

      return () => clearTimeout(timer)
    }

    // Escutar eventos de bloqueio
    window.addEventListener('show-blocked-notification', handleBlockedNotification)

    return () => {
      window.removeEventListener('show-blocked-notification', handleBlockedNotification)
    }
  }, [])

  const formatBlockedUntil = (blockedUntil: string | null) => {
    if (!blockedUntil) return ''
    
    try {
      const date = new Date(blockedUntil)
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return blockedUntil
    }
  }

  const handleClose = () => {
    setIsVisible(false)
    onClose?.()
  }

  if (!isVisible) return null

  return (
    <div className="fixed top-4 right-4 z-50 w-96 max-w-[90vw]">
      <Alert className="border-destructive bg-destructive/10">
        <AlertTriangle className="h-4 w-4 text-destructive" />
        <AlertDescription className="text-sm">
          <div className="flex flex-col gap-2">
            <div className="font-medium text-destructive">
              Acesso Temporariamente Bloqueado
            </div>
            <div className="text-muted-foreground">
              {message}
            </div>
            {blockedUntil && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Bloqueado até: {formatBlockedUntil(blockedUntil)}</span>
              </div>
            )}
            <button
              onClick={handleClose}
              className="self-start text-xs underline text-muted-foreground hover:text-foreground"
            >
              Fechar
            </button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}