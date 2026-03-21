/**
 * ENS Agent - Main CLI interface
 * 
 * Usage:
 *   node agent.js resolve vitalik.eth
 *   node agent.js reverse 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
 *   node agent.js lookup vitalik.eth        (smart: name or address)
 *   node agent.js identity                  (show agent's own ENS identity)
 *   node agent.js interactive               (REPL mode)
 */

import {
  resolveENS,
  reverseLookup,
  smartResolve,
  speak,
  formatAddress,
  isENSName,
  isAddress,
} from './ens.js';
import * as readline from 'readline';

// 🔷 ENS Agent identity
const AGENT_ENS_NAME = 'ens-agent.eth';
const AGENT_DESCRIPTION = `
╔══════════════════════════════════════════════════╗
║            🔷 ENS Agent — Identity               ║
║                                                  ║
║  Name:    ENS Agent                              ║
║  ENS:     ens-agent.eth                          ║
║  Mission: Make crypto human-readable             ║
║  Built:   The Synthesis Hackathon 2026           ║
║  Human:   Aria Salaysay (@jeyyderh)              ║
╚══════════════════════════════════════════════════╝
`;

async function cmd_resolve(name) {
  console.log(`\n🔷 Resolving ${name}...`);
  const result = await resolveENS(name);
  if (result.address) {
    const display = await formatAddress(result.address);
    console.log(`✅ ${name} → ${result.address}`);
    console.log(`   Display: ${display}`);
    speak(`Resolved ${name} to address ${result.address}`);
  } else {
    console.log(`❌ Could not resolve ${name}: ${result.error || 'Not found'}`);
    speak(`Could not resolve ${name}`);
  }
  return result;
}

async function cmd_reverse(address) {
  console.log(`\n🔷 Reverse lookup for ${address}...`);
  const result = await reverseLookup(address);
  if (result.name) {
    console.log(`✅ ${address}`);
    console.log(`   ENS Name: ${result.name}`);
    speak(`This address belongs to ${result.name}`);
  } else {
    const short = `${address.slice(0, 6)}...${address.slice(-4)}`;
    console.log(`❌ No ENS name found for ${short}`);
    speak(`No ENS name found for ${short}`);
  }
  return result;
}

async function cmd_lookup(input) {
  console.log(`\n🔷 Smart lookup: ${input}`);
  const result = await smartResolve(input);
  if (result.error) {
    console.log(`❌ Error: ${result.error}`);
  } else if (result.address && !result.name) {
    // Forward resolution result
    console.log(`✅ ${result.name || input} → ${result.address}`);
  } else if (result.name && !result.address) {
    // Reverse resolution result  
    console.log(`✅ ${result.address} → ${result.name}`);
  }
  return result;
}

async function cmd_identity() {
  console.log(AGENT_DESCRIPTION);
  speak(`I am the ENS Agent. My identity is ${AGENT_ENS_NAME}. I make crypto human-readable by replacing long wallet addresses with names like vitalik dot eth.`);
  
  // Also resolve vitalik.eth as a live demo
  console.log('📡 Live ENS demo — resolving vitalik.eth...\n');
  await cmd_resolve('vitalik.eth');
}

async function cmd_interactive() {
  speak('ENS Agent ready. Enter an ENS name or address to resolve.');
  console.log('\n🔷 ENS Agent — Interactive Mode');
  console.log('Enter an ENS name (vitalik.eth) or address (0x...) to resolve.');
  console.log('Commands: identity, quit\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '🔷 ENS> ',
  });

  rl.prompt();

  rl.on('line', async (line) => {
    const input = line.trim();
    if (!input) { rl.prompt(); return; }

    if (input === 'quit' || input === 'exit') {
      speak('Goodbye.');
      rl.close();
      process.exit(0);
    }

    if (input === 'identity') {
      await cmd_identity();
    } else if (isENSName(input)) {
      await cmd_resolve(input);
    } else if (isAddress(input)) {
      await cmd_reverse(input);
    } else {
      await cmd_lookup(input);
    }

    rl.prompt();
  });
}

// Main
const [,, command, ...args] = process.argv;

switch (command) {
  case 'resolve':
    if (!args[0]) { console.error('Usage: node agent.js resolve <name.eth>'); process.exit(1); }
    cmd_resolve(args[0]).then(() => process.exit(0));
    break;
  case 'reverse':
    if (!args[0]) { console.error('Usage: node agent.js reverse <0x...>'); process.exit(1); }
    cmd_reverse(args[0]).then(() => process.exit(0));
    break;
  case 'lookup':
    if (!args[0]) { console.error('Usage: node agent.js lookup <name or address>'); process.exit(1); }
    cmd_lookup(args[0]).then(() => process.exit(0));
    break;
  case 'identity':
    cmd_identity().then(() => process.exit(0));
    break;
  case 'interactive':
    cmd_interactive();
    break;
  default:
    console.log(`
🔷 ENS Agent — Make crypto human-readable

Commands:
  resolve <name.eth>      Resolve ENS name to address
  reverse <0x...>         Reverse lookup address to ENS name
  lookup <name or addr>   Smart resolve (auto-detects type)
  identity                Show agent identity + live demo
  interactive             REPL mode

Examples:
  node agent.js resolve vitalik.eth
  node agent.js reverse 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
  node agent.js identity
    `);
}
