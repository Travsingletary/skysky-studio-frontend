# Quick Slack Setup Guide

Since you already have Slack set up from a previous project, here's how to quickly integrate it with your agent management system.

## 🚀 Quick Start (5 minutes)

### 1. Create Slack Webhook (Easiest Method)

1. **Go to your existing Slack app** or create a new one:
   - https://api.slack.com/apps
   - Use your existing app or create "SkySky Agent Manager"

2. **Enable Incoming Webhooks**:
   - In your app, go to "Incoming Webhooks"
   - Toggle "Activate Incoming Webhooks" to On
   - Click "Add New Webhook to Workspace"
   - Choose the channel where you want agent notifications
   - Copy the webhook URL

3. **Add to your environment**:
   ```bash
   # In your backend .env file
   SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   ```

### 2. Test the Integration

1. **Start your backend**:
   ```bash
   cd skysky-backend
   npm run dev
   ```

2. **Start your frontend**:
   ```bash
   npm run dev
   ```

3. **Test notifications**:
   - Go to `/agents` page
   - Enable remote access
   - Try starting/stopping agents
   - Check your Slack channel for notifications!

## 🎯 What You'll Get

### Instant Notifications
- 🟢 Agent started working
- ✅ Task completed
- ❌ Agent errors
- 🔄 Agent restarted
- 🔌 System status changes

### Example Slack Messages
```
🟢 Script Analyzer started task: Analyze scene 3 of 8
✅ Image Generator completed task: Generate shot 5
❌ Video Compiler encountered an error: Connection timeout
🔄 Shot Generator has been restarted
```

## 🔧 Advanced Setup (Optional)

If you want slash commands and interactive buttons:

### 1. Add Bot Token
1. In your Slack app, go to "OAuth & Permissions"
2. Add scopes: `chat:write`, `commands`
3. Install app to workspace
4. Copy the Bot User OAuth Token

### 2. Add Slash Commands
1. Go to "Slash Commands" in your app
2. Add these commands:
   - `/agents` - Show all agent statuses
   - `/agent-start` - Start an agent
   - `/agent-stop` - Stop an agent
   - `/agent-restart` - Restart an agent

### 3. Run Bot Server
```bash
# Install dependencies
npm install @slack/bolt axios

# Run bot server
node slack-bot-server.js
```

### 4. Test Commands
In Slack, try:
```
/agents
/agent-start agent-1 "Analyze script"
start agent script analyzer
```

## 🎮 Usage Examples

### From Slack
```
# Check all agents
/agents

# Start an agent
/agent-start agent-1 "Process video"

# Natural language
start agent image generator
stop video compiler
restart script analyzer
```

### From Web Interface
1. Go to `/agents` page
2. Enable remote access
3. Click agent cards to control them
4. Watch Slack for notifications

## 🔧 Environment Variables

### Backend (.env)
```env
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
# Optional for bot integration:
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_APP_TOKEN=xapp-your-app-token
```

### Frontend (.env)
```env
VITE_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
VITE_SLACK_BOT_TOKEN=xoxb-your-bot-token
VITE_SLACK_CHANNEL_ID=C1234567890
```

## 🐛 Troubleshooting

### Notifications not working?
1. Check webhook URL is correct
2. Verify app is installed to workspace
3. Check backend logs for errors
4. Test webhook with curl:
   ```bash
   curl -X POST -H 'Content-type: application/json' \
   --data '{"text":"Test message"}' \
   YOUR_WEBHOOK_URL
   ```

### Commands not working?
1. Verify bot token is correct
2. Check app permissions
3. Ensure slash commands are configured
4. Check bot server is running

### Web interface issues?
1. Check WebSocket connection
2. Verify backend is running
3. Check browser console for errors

## 🎉 You're Done!

Once set up, you'll have:
- ✅ Real-time agent notifications in Slack
- ✅ Remote agent control from anywhere
- ✅ Natural language commands
- ✅ Interactive buttons and slash commands
- ✅ Complete agent status overview

Your agents will now notify you on Slack whenever they start, complete tasks, or encounter issues - perfect for remote monitoring and control!
