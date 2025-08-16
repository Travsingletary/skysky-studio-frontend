# Backend Setup for SkySky Studio Agent Management

This guide will help you set up the backend server needed for remote agent management and notifications, including Slack integration.

## Prerequisites

- Node.js 18+ 
- Python 3.8+ (for AI agents)
- Redis (for real-time communication)
- Slack workspace (for notifications and remote control)

## Quick Setup

### 1. Create Backend Directory

```bash
mkdir skysky-backend
cd skysky-backend
npm init -y
```

### 2. Install Dependencies

```bash
npm install express socket.io cors dotenv redis axios
npm install -D nodemon @types/node typescript
```

### 3. Create Basic Server Structure

Create `server.js`:

```javascript
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const Redis = require('redis');
const axios = require('axios');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Redis connection
const redis = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.connect().catch(console.error);

// Slack webhook URL (optional)
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

// Mock agents data
let agents = [
  {
    id: 'agent-1',
    name: 'Script Analyzer',
    status: 'idle',
    currentTask: null,
    progress: null,
    lastSeen: new Date(),
    capabilities: ['script_analysis', 'scene_extraction', 'character_identification']
  },
  {
    id: 'agent-2', 
    name: 'Shot Generator',
    status: 'idle',
    currentTask: null,
    progress: null,
    lastSeen: new Date(),
    capabilities: ['shot_generation', 'camera_angles', 'lighting_specs']
  },
  {
    id: 'agent-3',
    name: 'Image Generator', 
    status: 'idle',
    currentTask: null,
    progress: null,
    lastSeen: new Date(),
    capabilities: ['image_generation', 'style_transfer', 'quality_enhancement']
  },
  {
    id: 'agent-4',
    name: 'Video Compiler',
    status: 'idle', 
    currentTask: null,
    progress: null,
    lastSeen: new Date(),
    capabilities: ['video_compilation', 'transition_effects', 'audio_sync']
  }
];

// Slack notification function
async function sendSlackNotification(message, attachments = []) {
  if (!SLACK_WEBHOOK_URL) return;
  
  try {
    await axios.post(SLACK_WEBHOOK_URL, {
      text: message,
      attachments: attachments
    });
  } catch (error) {
    console.error('Failed to send Slack notification:', error);
  }
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send initial agents data
  socket.emit('agent_update', { agents });

  // Handle agent actions
  socket.on('start_agent', async (data) => {
    const { agentId, task } = data;
    const agent = agents.find(a => a.id === agentId);
    
    if (agent) {
      agent.status = 'working';
      agent.currentTask = task;
      agent.progress = 0;
      agent.lastSeen = new Date();
      
      // Send Slack notification
      await sendSlackNotification(
        `🟢 *${agent.name}* started task: *${task}*`,
        [{
          color: '#36a64f',
          fields: [
            { title: 'Agent', value: agent.name, short: true },
            { title: 'Task', value: task, short: true }
          ]
        }]
      );
      
      // Simulate work progress
      const progressInterval = setInterval(() => {
        agent.progress += Math.random() * 10;
        if (agent.progress >= 100) {
          agent.progress = 100;
          agent.status = 'idle';
          agent.currentTask = null;
          clearInterval(progressInterval);
          
          // Send completion notification
          socket.emit('notification', {
            type: 'success',
            title: 'Task Completed',
            message: `Agent ${agent.name} completed task: ${task}`,
            timestamp: new Date()
          });
          
          // Send Slack completion notification
          await sendSlackNotification(
            `✅ *${agent.name}* completed task: *${task}*`,
            [{
              color: '#36a64f',
              fields: [
                { title: 'Agent', value: agent.name, short: true },
                { title: 'Task', value: task, short: true },
                { title: 'Status', value: 'Completed', short: true }
              ]
            }]
          );
        }
        
        io.emit('agent_update', { agents });
      }, 2000);
    }
  });

  socket.on('stop_agent', async (data) => {
    const { agentId } = data;
    const agent = agents.find(a => a.id === agentId);
    
    if (agent) {
      agent.status = 'idle';
      agent.currentTask = null;
      agent.progress = null;
      agent.lastSeen = new Date();
      
      // Send Slack notification
      await sendSlackNotification(
        `🛑 *${agent.name}* has been stopped`,
        [{
          color: '#ffa500',
          fields: [
            { title: 'Agent', value: agent.name, short: true },
            { title: 'Status', value: 'Stopped', short: true }
          ]
        }]
      );
      
      io.emit('agent_update', { agents });
    }
  });

  socket.on('restart_agent', async (data) => {
    const { agentId } = data;
    const agent = agents.find(a => a.id === agentId);
    
    if (agent) {
      agent.status = 'idle';
      agent.currentTask = null;
      agent.progress = null;
      agent.lastSeen = new Date();
      
      // Send Slack notification
      await sendSlackNotification(
        `🔄 *${agent.name}* has been restarted`,
        [{
          color: '#0066cc',
          fields: [
            { title: 'Agent', value: agent.name, short: true },
            { title: 'Status', value: 'Restarted', short: true }
          ]
        }]
      );
      
      io.emit('agent_update', { agents });
      
      socket.emit('notification', {
        type: 'info',
        title: 'Agent Restarted',
        message: `Agent ${agent.name} has been restarted`,
        timestamp: new Date()
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// API Routes for Slack bot
app.get('/api/agents', (req, res) => {
  res.json(agents);
});

app.post('/api/agents/:agentId/start', async (req, res) => {
  const { agentId } = req.params;
  const { task } = req.body;
  
  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  // Emit start_agent event to trigger the same logic
  io.emit('start_agent', { agentId, task });
  
  res.json({ success: true, message: `Started agent ${agentId}` });
});

app.post('/api/agents/:agentId/stop', async (req, res) => {
  const { agentId } = req.params;
  
  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  // Emit stop_agent event to trigger the same logic
  io.emit('stop_agent', { agentId });
  
  res.json({ success: true, message: `Stopped agent ${agentId}` });
});

app.post('/api/agents/:agentId/restart', async (req, res) => {
  const { agentId } = req.params;
  
  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  // Emit restart_agent event to trigger the same logic
  io.emit('restart_agent', { agentId });
  
  res.json({ success: true, message: `Restarted agent ${agentId}` });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Sync endpoint for service worker
app.post('/api/sync', (req, res) => {
  res.json({ status: 'synced', timestamp: new Date() });
});

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend should connect to: http://localhost:${PORT}`);
});
```

### 4. Create Package Scripts

Update `package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "build": "echo 'No build step needed'"
  }
}
```

### 5. Environment Variables

Create `.env`:

```env
PORT=8000
REDIS_URL=redis://localhost:6379
NODE_ENV=development
SLACK_WEBHOOK_URL=your_slack_webhook_url_here
```

## Slack Integration Setup

### Option 1: Webhook Integration (Simple)

1. **Create a Slack App**:
   - Go to https://api.slack.com/apps
   - Click "Create New App" → "From scratch"
   - Name it "SkySky Agent Manager"
   - Select your workspace

2. **Enable Incoming Webhooks**:
   - Go to "Incoming Webhooks" in the sidebar
   - Toggle "Activate Incoming Webhooks" to On
   - Click "Add New Webhook to Workspace"
   - Select the channel where you want notifications
   - Copy the webhook URL

3. **Add to Environment**:
   ```env
   SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   ```

### Option 2: Bot Integration (Advanced)

1. **Create a Slack App** (same as above)

2. **Add Bot Token Scopes**:
   - Go to "OAuth & Permissions"
   - Add these scopes:
     - `chat:write` - Send messages
     - `commands` - Add slash commands
     - `app_mentions:read` - Respond to mentions

3. **Install App to Workspace**:
   - Go to "Install App" in the sidebar
   - Click "Install to Workspace"
   - Copy the Bot User OAuth Token

4. **Add Slash Commands**:
   - Go to "Slash Commands"
   - Add these commands:
     - `/agents` - Show agent status
     - `/agent-start` - Start an agent
     - `/agent-stop` - Stop an agent
     - `/agent-restart` - Restart an agent
     - `/agent-help` - Show help

5. **Environment Variables**:
   ```env
   SLACK_BOT_TOKEN=xoxb-your-bot-token
   SLACK_SIGNING_SECRET=your-signing-secret
   SLACK_APP_TOKEN=xapp-your-app-token
   ```

6. **Run Slack Bot Server**:
   ```bash
   node slack-bot-server.js
   ```

## Running the Backend

1. Start Redis (if not already running):
```bash
redis-server
```

2. Start the backend server:
```bash
npm run dev
```

3. Start the Slack bot (if using bot integration):
```bash
node slack-bot-server.js
```

4. The server will be available at `http://localhost:8000`

## Frontend Connection

Your frontend is already configured to connect to `http://localhost:8000`. The WebSocket connection will automatically establish when you:

1. Navigate to the Agents page
2. Enable remote access
3. The connection status will show as "Connected"

## Testing Slack Integration

### Webhook Testing
1. Start your backend server
2. Try starting/stopping agents from the web interface
3. Check your Slack channel for notifications

### Bot Testing
1. Start both the backend server and Slack bot
2. In Slack, try these commands:
   - `/agents` - See all agent statuses
   - `/agent-start agent-1 "Analyze script"` - Start an agent
   - `/agent-stop agent-1` - Stop an agent
   - `/agent-help` - See all commands

### Natural Language Testing
In Slack, try typing:
- "start agent script analyzer"
- "stop image generator"
- "restart video compiler"

## Production Deployment

For production, consider:

1. **HTTPS**: Use SSL certificates for secure WebSocket connections
2. **Load Balancing**: Use Redis adapter for Socket.IO clustering
3. **Environment Variables**: Set proper production values
4. **Monitoring**: Add logging and health checks
5. **Security**: Implement authentication and rate limiting
6. **Slack Security**: Use proper signing verification for Slack requests

## Advanced Features

### Real AI Agents Integration

Replace the mock agents with real AI services:

```javascript
// Example: OpenAI integration
const { Configuration, OpenAIApi } = require('openai');

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// In your agent start handler:
socket.on('start_agent', async (data) => {
  const { agentId, task } = data;
  
  if (agentId === 'script-analyzer') {
    try {
      const completion = await openai.createCompletion({
        model: "text-davinci-003",
        prompt: `Analyze this script: ${task}`,
        max_tokens: 1000,
      });
      
      // Process result and update agent status
    } catch (error) {
      console.error('AI agent error:', error);
    }
  }
});
```

### Database Integration

For persistent agent state:

```javascript
// Example with MongoDB
const mongoose = require('mongoose');

const AgentSchema = new mongoose.Schema({
  id: String,
  name: String,
  status: String,
  currentTask: String,
  progress: Number,
  lastSeen: Date,
  capabilities: [String]
});

const Agent = mongoose.model('Agent', AgentSchema);
```

## Troubleshooting

### Connection Issues
- Check if Redis is running
- Verify CORS settings
- Check browser console for errors

### Agent Not Responding
- Check server logs
- Verify agent IDs match
- Check WebSocket connection status

### Slack Notifications Not Working
- Verify webhook URL is correct
- Check Slack app permissions
- Verify bot token is valid
- Check server logs for errors

### Slack Bot Not Responding
- Verify bot token and signing secret
- Check if bot is installed to workspace
- Verify slash commands are configured
- Check bot server logs
