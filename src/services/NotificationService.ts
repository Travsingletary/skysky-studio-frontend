class NotificationService {
  private registration: ServiceWorkerRegistration | null = null
  private isSupported = 'serviceWorker' in navigator && 'PushManager' in window

  async initialize() {
    if (!this.isSupported) {
      console.warn('Push notifications are not supported in this browser')
      return false
    }

    try {
      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker registered successfully')

      // Request notification permission
      const permission = await this.requestPermission()
      if (permission === 'granted') {
        console.log('Notification permission granted')
        return true
      } else {
        console.warn('Notification permission denied')
        return false
      }
    } catch (error) {
      console.error('Failed to initialize notification service:', error)
      return false
    }
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported) return 'denied'

    const permission = await Notification.requestPermission()
    return permission
  }

  async subscribeToPushNotifications() {
    if (!this.registration || !this.isSupported) return null

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(process.env.VITE_VAPID_PUBLIC_KEY || '')
      })

      console.log('Push notification subscription created:', subscription)
      return subscription
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error)
      return null
    }
  }

  async unsubscribeFromPushNotifications() {
    if (!this.registration) return false

    try {
      const subscription = await this.registration.pushManager.getSubscription()
      if (subscription) {
        await subscription.unsubscribe()
        console.log('Push notification subscription removed')
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error)
      return false
    }
  }

  async sendLocalNotification(title: string, options: NotificationOptions = {}) {
    if (!this.isSupported) return false

    const defaultOptions: NotificationOptions = {
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      vibrate: [100, 50, 100],
      requireInteraction: false,
      ...options
    }

    try {
      const notification = new Notification(title, defaultOptions)
      
      notification.onclick = (event) => {
        event.preventDefault()
        window.focus()
        notification.close()
        
        // Navigate to agents page if specified
        if (options.data?.actionUrl) {
          window.location.href = options.data.actionUrl
        }
      }

      return true
    } catch (error) {
      console.error('Failed to send local notification:', error)
      return false
    }
  }

  async sendAgentNotification(agentId: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    const icons = {
      info: '/icon-192x192.png',
      success: '/icon-192x192.png',
      warning: '/icon-192x192.png',
      error: '/icon-192x192.png'
    }

    const titles = {
      info: 'Agent Update',
      success: 'Agent Success',
      warning: 'Agent Warning',
      error: 'Agent Error'
    }

    await this.sendLocalNotification(titles[type], {
      body: message,
      icon: icons[type],
      data: {
        actionUrl: '/agents',
        agentId,
        type
      },
      tag: `agent-${agentId}`,
      requireInteraction: type === 'error'
    })
  }

  async sendTaskCompleteNotification(agentId: string, taskName: string) {
    await this.sendAgentNotification(
      agentId,
      `Agent ${agentId} completed task: ${taskName}`,
      'success'
    )
  }

  async sendAgentErrorNotification(agentId: string, errorMessage: string) {
    await this.sendAgentNotification(
      agentId,
      `Agent ${agentId} encountered an error: ${errorMessage}`,
      'error'
    )
  }

  async sendAgentStatusNotification(agentId: string, status: string) {
    await this.sendAgentNotification(
      agentId,
      `Agent ${agentId} status changed to: ${status}`,
      'info'
    )
  }

  // Utility function to convert VAPID key
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  // Check if notifications are enabled
  isNotificationEnabled(): boolean {
    return this.isSupported && Notification.permission === 'granted'
  }

  // Get current permission status
  getPermissionStatus(): NotificationPermission {
    return Notification.permission
  }

  // Request permission with user-friendly messaging
  async requestPermissionWithMessage(): Promise<boolean> {
    const permission = await this.requestPermission()
    
    if (permission === 'granted') {
      await this.sendLocalNotification(
        'Notifications Enabled',
        {
          body: 'You will now receive notifications about your agents',
          icon: '/icon-192x192.png'
        }
      )
      return true
    } else if (permission === 'denied') {
      // Show a message to the user about enabling notifications
      console.warn('Please enable notifications in your browser settings to receive agent updates')
      return false
    }
    
    return false
  }
}

// Create singleton instance
const notificationService = new NotificationService()

export default notificationService
