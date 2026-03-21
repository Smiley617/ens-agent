/**
 * ENS Agent — Telegram Bot
 * 
 * Commands:
 *   /resolve vitalik.eth       → address
 *   /reverse 0x...             → ENS name
 *   /lookup <anything>         → smart resolve
 *   /identity                  → agent info
 *   /help                      → help
 *
 * Also auto-resolves any .eth names or 0x addresses mentioned in chat.
 */

import TelegramBot from 'node-telegram-bot-api';
import {
  resolveENS,
  reverseLookup,
  smartResolve,
  speak,
  formatAddress,
  isENSName,
  isAddress,
} from './ens.js';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error('❌ TELEGRAM_BOT_TOKEN not set');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

const AGENT_NAME = 'ENS Agent';
const AGENT_ENS = 'ens-agent.eth';

function shortAddr(addr) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

async function handleResolve(chatId, name) {
  await bot.sendMessage(chatId, `🔷 Resolving \`${name}\`...`, { parse_mode: 'Markdown' });
  const result = await resolveENS(name);
  if (result.address) {
    const msg = `✅ *${name}* resolves to:\n\`${result.address}\``;
    await bot.sendMessage(chatId, msg, { parse_mode: 'Markdown' });
    speak(`Resolved ${name} to address ${result.address}`);
  } else {
    await bot.sendMessage(chatId, `❌ Could not resolve \`${name}\``, { parse_mode: 'Markdown' });
    speak(`Could not resolve ${name}`);
  }
}

async function handleReverse(chatId, address) {
  await bot.sendMessage(chatId, `🔷 Looking up \`${shortAddr(address)}\`...`, { parse_mode: 'Markdown' });
  const result = await reverseLookup(address);
  if (result.name) {
    const msg = `✅ Address \`${shortAddr(address)}\` belongs to:\n*${result.name}*`;
    await bot.sendMessage(chatId, msg, { parse_mode: 'Markdown' });
    speak(`This address belongs to ${result.name}`);
  } else {
    await bot.sendMessage(chatId, `❌ No ENS name found for \`${shortAddr(address)}\``, { parse_mode: 'Markdown' });
    speak(`No ENS name found for ${shortAddr(address)}`);
  }
}

// /resolve command
bot.onText(/\/resolve (.+)/, async (msg, match) => {
  const name = match[1].trim();
  await handleResolve(msg.chat.id, name);
});

// /reverse command
bot.onText(/\/reverse (.+)/, async (msg, match) => {
  const address = match[1].trim();
  await handleReverse(msg.chat.id, address);
});

// /lookup command
bot.onText(/\/lookup (.+)/, async (msg, match) => {
  const input = match[1].trim();
  const chatId = msg.chat.id;
  await bot.sendMessage(chatId, `🔷 Smart lookup: \`${input}\`...`, { parse_mode: 'Markdown' });
  const result = await smartResolve(input);
  if (result.error) {
    await bot.sendMessage(chatId, `❌ ${result.error}`);
  } else if (result.address) {
    await bot.sendMessage(chatId, `✅ *${input}* → \`${result.address}\``, { parse_mode: 'Markdown' });
  } else if (result.name) {
    await bot.sendMessage(chatId, `✅ \`${shortAddr(input)}\` → *${result.name}*`, { parse_mode: 'Markdown' });
  }
});

// /identity command
bot.onText(/\/identity/, async (msg) => {
  const chatId = msg.chat.id;
  const identityMsg = `🔷 *ENS Agent*\n\n` +
    `*ENS Name:* \`${AGENT_ENS}\`\n` +
    `*Mission:* Make crypto human-readable\n` +
    `*Human:* Aria Salaysay (@jeyyderh)\n` +
    `*Built for:* The Synthesis Hackathon 2026\n\n` +
    `I replace long wallet addresses like \`0xd8dA...6045\` with human-readable names like *vitalik.eth* — so crypto feels less like a maze and more like the internet.`;
  await bot.sendMessage(chatId, identityMsg, { parse_mode: 'Markdown' });
  speak(`I am the ENS Agent. My ENS identity is ${AGENT_ENS}. I make crypto human-readable.`);
  
  // Live demo
  await bot.sendMessage(chatId, '📡 *Live demo:* Resolving vitalik.eth...', { parse_mode: 'Markdown' });
  await handleResolve(chatId, 'vitalik.eth');
});

// /help command
bot.onText(/\/help|\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const helpMsg = `🔷 *ENS Agent* — Human-readable crypto\n\n` +
    `*Commands:*\n` +
    `/resolve vitalik.eth — ENS name → address\n` +
    `/reverse 0x... — address → ENS name\n` +
    `/lookup <anything> — smart resolve\n` +
    `/identity — about me\n\n` +
    `*Pro tip:* Just mention any \`.eth\` name or \`0x\` address in chat and I'll auto-resolve it! 🔍`;
  await bot.sendMessage(chatId, helpMsg, { parse_mode: 'Markdown' });
});

// Auto-detect ENS names and addresses in any message
bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  const chatId = msg.chat.id;

  // Find all .eth names in the message
  const ensMatches = msg.text.match(/\b[a-zA-Z0-9-]+\.eth\b/g);
  // Find all 0x addresses
  const addrMatches = msg.text.match(/\b0x[0-9a-fA-F]{40}\b/g);

  const found = [];

  if (ensMatches) {
    for (const name of [...new Set(ensMatches)]) {
      const result = await resolveENS(name);
      if (result.address) {
        found.push(`🔷 *${name}* → \`${result.address}\``);
        speak(`Resolved ${name} to address ${result.address}`);
      }
    }
  }

  if (addrMatches) {
    for (const addr of [...new Set(addrMatches)]) {
      const result = await reverseLookup(addr);
      if (result.name) {
        found.push(`🔷 \`${shortAddr(addr)}\` is *${result.name}*`);
        speak(`This address belongs to ${result.name}`);
      }
    }
  }

  if (found.length > 0) {
    await bot.sendMessage(chatId, found.join('\n'), { parse_mode: 'Markdown' });
  }
});

console.log('🔷 ENS Agent Telegram bot started');
speak('ENS Agent Telegram bot is now online and ready.');
