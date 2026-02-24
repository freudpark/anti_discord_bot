import { Client, GatewayIntentBits, Partials, AttachmentBuilder } from 'discord.js';
import { SELECTORS } from './selectors.js';
import 'dotenv/config';
import WebSocket from 'ws';
import http from 'http';

const CDP_PORT = 9222;
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel]
});

let cdpConnection = null;

async function getCDPTarget() {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:${CDP_PORT}/json`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const targets = JSON.parse(data);
                    const mainTarget = targets.find(t => t.type === 'page');
                    resolve(mainTarget ? mainTarget.webSocketDebuggerUrl : null);
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', reject);
    });
}

async function connectToCDP() {
    try {
        const wsUrl = await getCDPTarget();
        if (!wsUrl) throw new Error('No CDP target found. Is Antigravity running with --remote-debugging-port=9222?');

        cdpConnection = new WebSocket(wsUrl);
        cdpConnection.on('open', () => console.log('Connected to Antigravity CDP'));
        cdpConnection.on('error', (err) => console.error('CDP Connection Error:', err));
    } catch (err) {
        console.error('Failed to connect to CDP:', err.message);
    }
}

async function sendCDPCommand(method, params = {}) {
    if (!cdpConnection || cdpConnection.readyState !== WebSocket.OPEN) {
        await connectToCDP();
    }
    return new Promise((resolve) => {
        const id = Math.floor(Math.random() * 1000000);
        const message = JSON.stringify({ id, method, params });

        const handler = (data) => {
            const response = JSON.parse(data);
            if (response.id === id) {
                cdpConnection.off('message', handler);
                resolve(response.result);
            }
        };
        cdpConnection.on('message', handler);
        cdpConnection.send(message);
    });
}

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}!`);
    connectToCDP();
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (process.env.DISCORD_ALLOWED_USER_ID && message.author.id !== process.env.DISCORD_ALLOWED_USER_ID) return;

    if (message.content === '/status') {
        const connected = cdpConnection && cdpConnection.readyState === WebSocket.OPEN;
        return message.reply(`Antigravity CDP Status: ${connected ? 'Connected ✅' : 'Disconnected ❌'}`);
    }

    if (message.content.startsWith('/')) return; // Ignore other slash commands for now

    // Send message to Antigravity
    try {
        await sendCDPCommand('Runtime.evaluate', {
            expression: `
                (function() {
                    const input = document.querySelector('${SELECTORS.CHAT_INPUT}');
                    if (input) {
                        input.innerText = "${message.content.replace(/"/g, '\\"').replace(/\n/g, '\\n')}";
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        const sendBtn = document.querySelector('${SELECTORS.SEND_BUTTON}');
                        if (sendBtn) sendBtn.click();
                    }
                })()
            `
        });
        message.react('👍');
    } catch (err) {
        message.reply(`Error sending message: ${err.message}`);
    }
});

client.login(process.env.DISCORD_BOT_TOKEN);
