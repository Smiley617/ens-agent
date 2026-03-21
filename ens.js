/**
 * ENS Agent - Core ENS resolution module
 * Resolves ENS names ↔ addresses using Ethereum mainnet + Base L2
 * Never shows raw addresses without attempting reverse lookup first.
 */

import { createPublicClient, http } from 'viem';
import { mainnet, base } from 'viem/chains';
import { execSync } from 'child_process';
import { normalize } from 'viem/ens';

// Ethereum mainnet client (ENS lives here)
const ethClient = createPublicClient({
  chain: mainnet,
  transport: http('https://eth.llamarpc.com'),
});

// Base L2 client
const baseClient = createPublicClient({
  chain: base,
  transport: http('https://mainnet.base.org'),
});

/**
 * Resolve ENS name → address
 * @param {string} name - ENS name (e.g. "vitalik.eth")
 * @returns {Promise<{name: string, address: string|null, error?: string}>}
 */
export async function resolveENS(name) {
  try {
    const normalized = normalize(name);
    const address = await ethClient.getEnsAddress({ name: normalized });
    return { name, address: address || null };
  } catch (err) {
    return { name, address: null, error: err.message };
  }
}

/**
 * Reverse lookup: address → ENS name
 * @param {string} address - Ethereum address (0x...)
 * @returns {Promise<{address: string, name: string|null, error?: string}>}
 */
export async function reverseLookup(address) {
  try {
    const name = await ethClient.getEnsName({ address });
    return { address, name: name || null };
  } catch (err) {
    return { address, name: null, error: err.message };
  }
}

/**
 * Get ENS avatar for a name
 * @param {string} name - ENS name
 * @returns {Promise<string|null>}
 */
export async function getAvatar(name) {
  try {
    const normalized = normalize(name);
    const avatar = await ethClient.getEnsAvatar({ name: normalized });
    return avatar;
  } catch {
    return null;
  }
}

/**
 * Format address for display - always try to show ENS name
 * @param {string} address
 * @returns {Promise<string>} - "name.eth (0x1234...abcd)" or "0x1234...abcd"
 */
export async function formatAddress(address) {
  const { name } = await reverseLookup(address);
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;
  if (name) {
    return `${name} (${short})`;
  }
  return short;
}

/**
 * Speak a message via espeak-ng (TTS)
 * @param {string} text
 */
export function speak(text) {
  try {
    // Clean text for speech
    const clean = text.replace(/0x[0-9a-fA-F]+/g, (addr) => {
      return addr.slice(0, 6) + '... ' + addr.slice(-4);
    });
    execSync(`espeak-ng -s 140 -p 50 ${JSON.stringify(clean)} 2>/dev/null`, {
      timeout: 10000,
    });
  } catch {
    // TTS is best-effort, never block on failure
  }
}

/**
 * Resolve and announce an ENS name with voice
 */
export async function resolveAndAnnounce(name) {
  const result = await resolveENS(name);
  if (result.address) {
    const msg = `Resolved ${name} to address ${result.address}`;
    speak(msg);
    return { ...result, announced: true };
  } else {
    speak(`Could not resolve ${name}`);
    return { ...result, announced: false };
  }
}

/**
 * Reverse lookup and announce with voice
 */
export async function reverseAndAnnounce(address) {
  const result = await reverseLookup(address);
  if (result.name) {
    const msg = `This address belongs to ${result.name}`;
    speak(msg);
    return { ...result, announced: true };
  } else {
    const short = `${address.slice(0, 6)} ... ${address.slice(-4)}`;
    speak(`No ENS name found for ${short}`);
    return { ...result, announced: false };
  }
}

/**
 * Check if a string looks like an ENS name
 */
export function isENSName(str) {
  return /^[a-zA-Z0-9-]+\.eth$/.test(str.trim());
}

/**
 * Check if a string looks like an Ethereum address
 */
export function isAddress(str) {
  return /^0x[0-9a-fA-F]{40}$/.test(str.trim());
}

/**
 * Smart resolve: accepts either ENS name or address
 */
export async function smartResolve(input) {
  const trimmed = input.trim();
  if (isENSName(trimmed)) {
    return resolveAndAnnounce(trimmed);
  } else if (isAddress(trimmed)) {
    return reverseAndAnnounce(trimmed);
  } else {
    // Try appending .eth
    if (!trimmed.includes('.')) {
      return resolveAndAnnounce(`${trimmed}.eth`);
    }
    return { error: 'Not a valid ENS name or Ethereum address', input };
  }
}
