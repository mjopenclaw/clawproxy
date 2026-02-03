import type { Address, Hash, PublicClient, WalletClient, Hex } from 'viem';

// ============================================================================
// Config
// ============================================================================

/**
 * ClawProxy SDK Configuration
 */
export interface ClawProxyConfig {
  /** Contract address */
  address: Address;
  /** Public client for read operations */
  publicClient: PublicClient;
  /** Wallet client for write operations (optional) */
  walletClient?: WalletClient;
}

// ============================================================================
// Session Key Types
// ============================================================================

/**
 * Session key for AI agent transactions
 */
export interface SessionKey {
  /** Session key address */
  key: Address;
  /** Expiration timestamp */
  expiresAt: bigint;
  /** Daily spending limit */
  dailyLimit: bigint;
  /** Amount spent today */
  spentToday: bigint;
  /** Last daily reset timestamp */
  lastResetTime: bigint;
  /** Whether key is active */
  active: boolean;
}

/**
 * Parameters for creating a session key
 */
export interface CreateSessionKeyParams {
  /** Address of the session key */
  key: Address;
  /** Duration in seconds */
  duration: bigint;
  /** Daily spending limit in wei */
  dailyLimit: bigint;
}

// ============================================================================
// World ID Types
// ============================================================================

/**
 * World ID zero-knowledge proof
 */
export interface WorldIdProof {
  /** Merkle root of the identity set */
  root: bigint;
  /** Nullifier hash for this verification */
  nullifierHash: bigint;
  /** ZK proof (8 elements) */
  proof: readonly [bigint, bigint, bigint, bigint, bigint, bigint, bigint, bigint];
}

// ============================================================================
// Transaction Types
// ============================================================================

/**
 * Single transaction parameters
 */
export interface ExecuteParams {
  /** Target address */
  to: Address;
  /** ETH value to send */
  value: bigint;
  /** Call data */
  data: Hex;
}

/**
 * Batch transaction parameters
 */
export interface ExecuteBatchParams {
  /** Target addresses */
  targets: Address[];
  /** ETH values to send */
  values: bigint[];
  /** Call data array */
  datas: Hex[];
}

/**
 * Transaction result
 */
export interface TransactionResult {
  /** Transaction hash */
  hash: Hash;
  /** Wait for transaction confirmation */
  wait: () => Promise<void>;
}

// ============================================================================
// Proxy Info Types
// ============================================================================

/**
 * ClawProxy state information
 */
export interface ProxyInfo {
  /** Contract owner address */
  owner: Address;
  /** Whether World ID is verified */
  isWorldIdVerified: boolean;
  /** Transaction nonce */
  nonce: bigint;
  /** Whether contract is paused */
  paused: boolean;
}

/**
 * World ID configuration
 */
export interface WorldIdConfig {
  /** World ID contract address */
  worldId: Address;
  /** Group ID (1 = Orb verified) */
  groupId: bigint;
  /** External nullifier */
  externalNullifier: bigint;
  /** Whether verified */
  isVerified: boolean;
  /** Stored nullifier hash (if verified) */
  nullifierHash: bigint;
}

/**
 * Global spending limits
 */
export interface GlobalLimits {
  /** Daily spending limit */
  dailyLimit: bigint;
  /** Amount spent today */
  spentToday: bigint;
  /** Last reset timestamp */
  lastResetTime: bigint;
}

// ============================================================================
// Re-export ABI
// ============================================================================

export { CLAWPROXY_ABI } from './abi.js';
