# SkySky Studio - Remote Agent Management via Slack

A comprehensive AI-powered script-to-video generation platform with remote agent management through Slack notifications and commands.

## 🚀 Features

### Remote Agent Management via Slack
- **Real-time Notifications**: Get instant Slack notifications about agent status changes
- **Slash Commands**: Control agents directly from Slack with `/agent-start`, `/agent-stop`, etc.
- **Natural Language**: Use natural language like "start agent script analyzer"
- **Interactive Buttons**: Click buttons in Slack messages to control agents
- **Status Overview**: Get complete agent status with `/agents` command

### Agent Capabilities
- **Script Analyzer**: AI-powered script analysis and scene extraction
- **Shot Generator**: Automatic shot list generation with camera angles
- **Image Generator**: AI image generation for scenes
- **Video Compiler**: Video compilation with transitions and effects

### Web Interface
- **Real-time Dashboard**: Monitor all agents in real-time
- **Visual Controls**: Start, stop, and restart agents with a click
- **Status Monitoring**: See agent progress and current tasks
- **Notification Center**: View all agent events and notifications

## 📱 Slack Integration

### Getting Started

1. **Set Up Slack App**:
   ```bash
   # Follow the backend-setup.md guide for detailed instructions
   # Quick setup: Create webhook or bot integration
   ```

2. **Start the Backend Server**:
   ```bash
   cd skysky-backend
   npm run dev
   ```

3. **Start the Frontend**:
   ```bash
   npm run dev
   ```

4. **Configure Slack**:
   - Add webhook URL or bot token to environment variables
   - Test notifications by starting/stopping agents

### Slack Commands

#### Slash Commands
- `/agents` - Show all agent statuses
- `/agent-start <agent_id> [task]` - Start an agent with optional task
- `/agent-stop <agent_id>` - Stop an agent
- `/agent-restart <agent_id>` - Restart an agent
- `/agent-help` - Show all available commands

#### Natural Language
- "start agent script analyzer"
- "stop image generator"
- "restart video compiler"
- "show agent status"

#### Interactive Controls
- Click buttons in agent status messages
- Use reaction emojis for quick actions
- Reply to messages with commands

### Notification Types

#### Agent Status Updates
- 🟢 Agent started working
- 🟡 Agent became idle
- 🔴 Agent encountered error
- ⚫ Agent went offline

#### Task Events
- ✅ Task completed successfully
- ❌ Task failed with error
- ⏳ Task progress updates
- 🔄 Agent restarted

#### System Events
- 🔌 Remote access enabled/disabled
- 🌐 Server connection status
- ⚠️ System warnings and alerts

## 🔧 Setup Instructions

### Prerequisites
- Node.js 18+
- Redis (for real-time communication)
- Slack workspace
- Modern browser with WebSocket support

### Frontend Setup
```bash
# Install dependencies
npm install

# Copy environment template
cp env.example .env

# Edit .env with your Slack configuration
# VITE_SLACK_WEBHOOK_URL=your_webhook_url

# Start development server
npm run dev
```

### Backend Setup
See `backend-setup.md` for detailed backend setup instructions.

### Slack Setup Options

#### Option 1: Webhook Integration (Simple)
1. Create Slack app at https://api.slack.com/apps
2. Enable Incoming Webhooks
3. Add webhook URL to environment variables
4. Test with agent actions

#### Option 2: Bot Integration (Advanced)
1. Create Slack app with bot token
2. Add slash commands and permissions
3. Install app to workspace
4. Run bot server alongside backend

## 📋 Usage Guide

### Web Interface

1. **Navigate to Agents Page**
   - Click "Agents" in the navigation
   - View all available agents and their status

2. **Enable Remote Access**
   - Toggle "Remote Access" button
   - Wait for connection confirmation

3. **Control Agents**
   - Click on any agent card
   - Use Start/Stop/Restart buttons
   - Monitor progress in real-time

4. **View Notifications**
   - Click the bell icon
   - View all notifications
   - Mark as read or clear all

### Slack Interface

1. **Check Agent Status**
   ```
   /agents
   ```

2. **Start an Agent**
   ```
   /agent-start agent-1 "Analyze script"
   ```

3. **Stop an Agent**
   ```
   /agent-stop agent-1
   ```

4. **Natural Language**
   ```
   start agent script analyzer
   stop image generator
   restart video compiler
   ```

### Notification Management

#### Types of Notifications
- **Task Completion**: When agents finish their work
- **Status Changes**: When agents go online/offline
- **Errors**: When agents encounter issues
- **System Alerts**: Connection status and updates

#### Managing Notifications
- **Slack Channel**: All notifications go to configured channel
- **Muting**: Use Slack's built-in notification settings
- **Threading**: Reply to notifications for context
- **Search**: Use Slack search to find past notifications

## 🔒 Security Considerations

### Slack Security
- **Webhook URLs**: Keep webhook URLs private
- **Bot Tokens**: Secure bot tokens and signing secrets
- **Channel Access**: Control who can see agent notifications
- **Command Permissions**: Restrict who can use slash commands

### Remote Access Security
- **HTTPS**: Use SSL certificates in production
- **Authentication**: Implement user authentication
- **Rate Limiting**: Prevent abuse of agent controls
- **IP Whitelisting**: Restrict access to trusted networks

### Data Protection
- **Encryption**: Encrypt sensitive data in transit
- **Access Control**: Implement role-based permissions
- **Audit Logs**: Track all agent actions
- **Backup**: Regular backups of agent configurations

## 🚀 Production Deployment

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy to your hosting service
# (Vercel, Netlify, AWS S3, etc.)
```

### Backend Deployment
1. **Environment Setup**
   ```bash
   # Set production environment variables
   NODE_ENV=production
   PORT=8000
   REDIS_URL=your-redis-url
   SLACK_WEBHOOK_URL=your-webhook-url
   ```

2. **Process Management**
   ```bash
   # Use PM2 for process management
   npm install -g pm2
   pm2 start server.js --name skysky-backend
   pm2 start slack-bot-server.js --name slack-bot
   ```

3. **Load Balancing**
   - Use Redis adapter for Socket.IO clustering
   - Implement proper load balancing
   - Set up health checks

### Slack Production Setup
- **App Verification**: Submit app for verification if needed
- **Rate Limits**: Respect Slack's API rate limits
- **Error Handling**: Implement proper error handling
- **Monitoring**: Monitor bot performance and errors

## 🐛 Troubleshooting

### Connection Issues
- **Check Backend**: Ensure backend server is running
- **Network**: Verify network connectivity
- **Firewall**: Check firewall settings
- **CORS**: Verify CORS configuration

### Slack Issues
- **Webhook URL**: Verify webhook URL is correct
- **Bot Token**: Check bot token is valid
- **Permissions**: Verify app has required permissions
- **Channel Access**: Ensure bot can post to channel

### Agent Problems
- **Status**: Check agent status in Slack with `/agents`
- **Logs**: Review backend logs for errors
- **Restart**: Try restarting problematic agents
- **Configuration**: Verify agent configurations

## 📞 Support

### Getting Help
1. Check the troubleshooting section
2. Review backend logs
3. Test Slack commands
4. Check network connectivity

### Common Issues
- **Agents not responding**: Check backend connection
- **Slack notifications not working**: Verify webhook URL
- **Commands not working**: Check bot permissions
- **Web interface issues**: Clear browser cache

## 🔮 Future Enhancements

### Planned Features
- **Voice Commands**: Control agents with voice in Slack
- **AI Chat**: Chat interface for agent management
- **Advanced Analytics**: Detailed agent performance metrics
- **Multi-Workspace**: Support for multiple Slack workspaces
- **API Integration**: Connect with external AI services

### Slack Improvements
- **Interactive Modals**: Rich forms for agent configuration
- **Home Tab**: Personalized agent dashboard
- **Workflow Builder**: Create automated agent workflows
- **Advanced Permissions**: Granular access control

---

**SkySky Studio** - Empowering creators with AI-powered video generation and remote agent management via Slack.
