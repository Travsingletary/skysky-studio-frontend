import { WebClient } from '@slack/web-api'
import { Agent } from '../context/ProjectContext'

class SlackService {
  private client: WebClient | null = null
  private webhookUrl: string | null = null
  private channelId: string | null = null
  private isEnabled: boolean = false

  constructor() {
    this.initialize()
  }

  private initialize() {
    // Get Slack configuration from environment variables
    const token = process.env.VITE_SLACK_BOT_TOKEN
    const webhookUrl = process.env.VITE_SLACK_WEBHOOK_URL
    const channelId = process.env.VITE_SLACK_CHANNEL_ID

    if (token) {
      this.client = new WebClient(token)
      this.isEnabled = true
    }

    if (webhookUrl) {
      this.webhookUrl = webhookUrl
      this.isEnabled = true
    }

    if (channelId) {
      this.channelId = channelId
    }
  }

  // Send notification to Slack
  async sendNotification(message: string, attachments?: any[]) {
    if (!this.isEnabled) {
      console.warn('Slack integration not configured')
      return false
    }

    try {
      if (this.client && this.channelId) {
        await this.client.chat.postMessage({
          channel: this.channelId,
          text: message,
          attachments: attachments,
          unfurl_links: false
        })
        return true
      } else if (this.webhookUrl) {
        await this.sendWebhookMessage(message, attachments)
        return true
      }
    } catch (error) {
      console.error('Failed to send Slack notification:', error)
      return false
    }

    return false
  }

  // Send webhook message (fallback method)
  private async sendWebhookMessage(message: string, attachments?: any[]) {
    if (!this.webhookUrl) return

    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: message,
          attachments: attachments
        })
      })

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.status}`)
      }
    } catch (error) {
      console.error('Webhook message failed:', error)
    }
  }

  // Send agent status update
  async sendAgentStatusUpdate(agent: Agent) {
    const statusEmoji = this.getStatusEmoji(agent.status)
    const message = `${statusEmoji} *${agent.name}* is now *${agent.status}*`
    
    const attachments = [{
      color: this.getStatusColor(agent.status),
      fields: [
        {
          title: 'Status',
          value: agent.status,
          short: true
        },
        {
          title: 'Last Seen',
          value: agent.lastSeen.toLocaleTimeString(),
          short: true
        }
      ]
    }]

    if (agent.currentTask) {
      attachments[0].fields.push({
        title: 'Current Task',
        value: agent.currentTask,
        short: false
      })
    }

    if (agent.progress !== undefined) {
      attachments[0].fields.push({
        title: 'Progress',
        value: `${agent.progress}%`,
        short: true
      })
    }

    return this.sendNotification(message, attachments)
  }

  // Send agent task completion notification
  async sendTaskCompletionNotification(agent: Agent, task: string, result?: any) {
    const message = `✅ *${agent.name}* completed task: *${task}*`
    
    const attachments = [{
      color: '#36a64f',
      fields: [
        {
          title: 'Agent',
          value: agent.name,
          short: true
        },
        {
          title: 'Task',
          value: task,
          short: true
        }
      ]
    }]

    if (result) {
      attachments[0].fields.push({
        title: 'Result',
        value: typeof result === 'string' ? result : JSON.stringify(result, null, 2),
        short: false
      })
    }

    return this.sendNotification(message, attachments)
  }

  // Send agent error notification
  async sendAgentErrorNotification(agent: Agent, error: string) {
    const message = `❌ *${agent.name}* encountered an error`
    
    const attachments = [{
      color: '#ff0000',
      fields: [
        {
          title: 'Agent',
          value: agent.name,
          short: true
        },
        {
          title: 'Error',
          value: error,
          short: false
        }
      ]
    }]

    return this.sendNotification(message, attachments)
  }

  // Send agent list (for status overview)
  async sendAgentList(agents: Agent[]) {
    const message = '🤖 *Agent Status Overview*'
    
    const attachments = agents.map(agent => ({
      color: this.getStatusColor(agent.status),
      title: agent.name,
      fields: [
        {
          title: 'Status',
          value: `${this.getStatusEmoji(agent.status)} ${agent.status}`,
          short: true
        },
        {
          title: 'Last Seen',
          value: agent.lastSeen.toLocaleTimeString(),
          short: true
        }
      ]
    }))

    if (agents.some(agent => agent.currentTask)) {
      agents.forEach((agent, index) => {
        if (agent.currentTask) {
          attachments[index].fields.push({
            title: 'Current Task',
            value: agent.currentTask,
            short: false
          })
        }
        if (agent.progress !== undefined) {
          attachments[index].fields.push({
            title: 'Progress',
            value: `${agent.progress}%`,
            short: true
          })
        }
      })
    }

    return this.sendNotification(message, attachments)
  }

  // Send interactive message with action buttons
  async sendInteractiveMessage(agent: Agent) {
    const message = `🎮 *Control ${agent.name}*`
    
    const attachments = [{
      color: this.getStatusColor(agent.status),
      title: agent.name,
      text: `Current status: ${agent.status}`,
      actions: [
        {
          name: 'start',
          text: 'Start',
          type: 'button',
          style: 'primary',
          value: `start_${agent.id}`
        },
        {
          name: 'stop',
          text: 'Stop',
          type: 'button',
          style: 'danger',
          value: `stop_${agent.id}`
        },
        {
          name: 'restart',
          text: 'Restart',
          type: 'button',
          value: `restart_${agent.id}`
        }
      ]
    }]

    return this.sendNotification(message, attachments)
  }

  // Send system notification
  async sendSystemNotification(title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    const emoji = this.getTypeEmoji(type)
    const color = this.getTypeColor(type)
    
    const formattedMessage = `${emoji} *${title}*`
    
    const attachments = [{
      color: color,
      text: message
    }]

    return this.sendNotification(formattedMessage, attachments)
  }

  // Utility methods
  private getStatusEmoji(status: string): string {
    switch (status) {
      case 'working': return '🟢'
      case 'idle': return '🟡'
      case 'error': return '🔴'
      case 'offline': return '⚫'
      default: return '❓'
    }
  }

  private getStatusColor(status: string): string {
    switch (status) {
      case 'working': return '#36a64f'
      case 'idle': return '#ffa500'
      case 'error': return '#ff0000'
      case 'offline': return '#808080'
      default: return '#808080'
    }
  }

  private getTypeEmoji(type: string): string {
    switch (type) {
      case 'success': return '✅'
      case 'error': return '❌'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return 'ℹ️'
    }
  }

  private getTypeColor(type: string): string {
    switch (type) {
      case 'success': return '#36a64f'
      case 'error': return '#ff0000'
      case 'warning': return '#ffa500'
      case 'info': return '#0066cc'
      default: return '#0066cc'
    }
  }

  // Check if Slack is enabled
  isSlackEnabled(): boolean {
    return this.isEnabled
  }

  // Update configuration
  updateConfig(token?: string, webhookUrl?: string, channelId?: string) {
    if (token) {
      this.client = new WebClient(token)
      this.isEnabled = true
    }
    
    if (webhookUrl) {
      this.webhookUrl = webhookUrl
      this.isEnabled = true
    }
    
    if (channelId) {
      this.channelId = channelId
    }
  }
}

// Create singleton instance
const slackService = new SlackService()

export default slackService
