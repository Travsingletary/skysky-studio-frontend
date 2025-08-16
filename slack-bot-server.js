const { App } = require('@slack/bolt');
const axios = require('axios');

// Initialize Slack app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN
});

// Agent management API endpoint
const AGENT_API_URL = process.env.AGENT_API_URL || 'http://localhost:8000';

// Slash command: /agents status
app.command('/agents', async ({ command, ack, respond }) => {
  await ack();
  
  try {
    const response = await axios.get(`${AGENT_API_URL}/api/agents`);
    const agents = response.data;
    
    const agentList = agents.map(agent => {
      const statusEmoji = getStatusEmoji(agent.status);
      return `${statusEmoji} *${agent.name}*: ${agent.status}`;
    }).join('\n');
    
    await respond({
      text: '🤖 *Agent Status Overview*',
      attachments: [{
        color: '#36a64f',
        text: agentList || 'No agents found'
      }]
    });
  } catch (error) {
    console.error('Error fetching agents:', error);
    await respond({
      text: '❌ Error fetching agent status',
      response_type: 'ephemeral'
    });
  }
});

// Slash command: /agent start <agent_id> <task>
app.command('/agent-start', async ({ command, ack, respond }) => {
  await ack();
  
  const args = command.text.split(' ');
  const agentId = args[0];
  const task = args.slice(1).join(' ') || 'Default task';
  
  if (!agentId) {
    await respond({
      text: '❌ Please specify an agent ID: `/agent-start <agent_id> [task]`',
      response_type: 'ephemeral'
    });
    return;
  }
  
  try {
    // Send command to agent server via WebSocket or HTTP
    await axios.post(`${AGENT_API_URL}/api/agents/${agentId}/start`, {
      task: task
    });
    
    await respond({
      text: `✅ Started agent *${agentId}* with task: *${task}*`,
      response_type: 'in_channel'
    });
  } catch (error) {
    console.error('Error starting agent:', error);
    await respond({
      text: `❌ Error starting agent *${agentId}*`,
      response_type: 'ephemeral'
    });
  }
});

// Slash command: /agent stop <agent_id>
app.command('/agent-stop', async ({ command, ack, respond }) => {
  await ack();
  
  const agentId = command.text.trim();
  
  if (!agentId) {
    await respond({
      text: '❌ Please specify an agent ID: `/agent-stop <agent_id>`',
      response_type: 'ephemeral'
    });
    return;
  }
  
  try {
    await axios.post(`${AGENT_API_URL}/api/agents/${agentId}/stop`);
    
    await respond({
      text: `🛑 Stopped agent *${agentId}*`,
      response_type: 'in_channel'
    });
  } catch (error) {
    console.error('Error stopping agent:', error);
    await respond({
      text: `❌ Error stopping agent *${agentId}*`,
      response_type: 'ephemeral'
    });
  }
});

// Slash command: /agent restart <agent_id>
app.command('/agent-restart', async ({ command, ack, respond }) => {
  await ack();
  
  const agentId = command.text.trim();
  
  if (!agentId) {
    await respond({
      text: '❌ Please specify an agent ID: `/agent-restart <agent_id>`',
      response_type: 'ephemeral'
    });
    return;
  }
  
  try {
    await axios.post(`${AGENT_API_URL}/api/agents/${agentId}/restart`);
    
    await respond({
      text: `🔄 Restarted agent *${agentId}*`,
      response_type: 'in_channel'
    });
  } catch (error) {
    console.error('Error restarting agent:', error);
    await respond({
      text: `❌ Error restarting agent *${agentId}*`,
      response_type: 'ephemeral'
    });
  }
});

// Interactive message handling (for buttons)
app.action(/^(start|stop|restart)_(.+)$/, async ({ action, ack, respond }) => {
  await ack();
  
  const [, actionType, agentId] = action.value.match(/^(start|stop|restart)_(.+)$/);
  
  try {
    let endpoint, message;
    
    switch (actionType) {
      case 'start':
        endpoint = 'start';
        message = `✅ Started agent *${agentId}*`;
        break;
      case 'stop':
        endpoint = 'stop';
        message = `🛑 Stopped agent *${agentId}*`;
        break;
      case 'restart':
        endpoint = 'restart';
        message = `🔄 Restarted agent *${agentId}*`;
        break;
    }
    
    await axios.post(`${AGENT_API_URL}/api/agents/${agentId}/${endpoint}`);
    
    await respond({
      text: message,
      response_type: 'in_channel'
    });
  } catch (error) {
    console.error(`Error ${actionType}ing agent:`, error);
    await respond({
      text: `❌ Error ${actionType}ing agent *${agentId}*`,
      response_type: 'ephemeral'
    });
  }
});

// Message event handling for natural language commands
app.message(/^(start|stop|restart)\s+(agent\s+)?(.+)/i, async ({ message, say }) => {
  const [, action, , agentName] = message.text.match(/^(start|stop|restart)\s+(agent\s+)?(.+)/i);
  
  try {
    // Get agent by name
    const agentsResponse = await axios.get(`${AGENT_API_URL}/api/agents`);
    const agents = agentsResponse.data;
    const agent = agents.find(a => a.name.toLowerCase().includes(agentName.toLowerCase()));
    
    if (!agent) {
      await say(`❌ Agent not found: *${agentName}*`);
      return;
    }
    
    let endpoint, message;
    
    switch (action.toLowerCase()) {
      case 'start':
        endpoint = 'start';
        message = `✅ Started *${agent.name}*`;
        break;
      case 'stop':
        endpoint = 'stop';
        message = `🛑 Stopped *${agent.name}*`;
        break;
      case 'restart':
        endpoint = 'restart';
        message = `🔄 Restarted *${agent.name}*`;
        break;
    }
    
    await axios.post(`${AGENT_API_URL}/api/agents/${agent.id}/${endpoint}`);
    
    await say(message);
  } catch (error) {
    console.error('Error processing message command:', error);
    await say('❌ Error processing command');
  }
});

// Help command
app.command('/agent-help', async ({ command, ack, respond }) => {
  await ack();
  
  const helpText = `
🤖 *Agent Management Commands*

*Slash Commands:*
• \`/agents\` - Show all agent statuses
• \`/agent-start <agent_id> [task]\` - Start an agent with optional task
• \`/agent-stop <agent_id>\` - Stop an agent
• \`/agent-restart <agent_id>\` - Restart an agent
• \`/agent-help\` - Show this help message

*Natural Language:*
• "start agent script analyzer"
• "stop image generator"
• "restart video compiler"

*Interactive Buttons:*
Click buttons in agent status messages to control agents directly.

*Status Indicators:*
🟢 Working - Agent is actively processing
🟡 Idle - Agent is ready for tasks
🔴 Error - Agent encountered an error
⚫ Offline - Agent is not responding
  `;
  
  await respond({
    text: helpText,
    response_type: 'ephemeral'
  });
});

// Utility function to get status emoji
function getStatusEmoji(status) {
  switch (status) {
    case 'working': return '🟢';
    case 'idle': return '🟡';
    case 'error': return '🔴';
    case 'offline': return '⚫';
    default: return '❓';
  }
}

// Error handling
app.error((error) => {
  console.error('Slack app error:', error);
});

// Start the app
(async () => {
  await app.start();
  console.log('⚡️ Slack bot is running!');
})();
