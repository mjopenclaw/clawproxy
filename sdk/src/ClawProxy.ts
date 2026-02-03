import {
  type Address,
  type PublicClient,
  type WalletClient,
  type Chain,
  type Hex,
  formatEther,
  parseEther,
  encodeFunctionData,
} from 'viem';

import { CLAWPROXY_ABI } from './abi.js';
import type {
  ClawProxyConfig,
  SessionKey,
  CreateSessionKeyParams,
  WorldIdProof,
  ExecuteParams,
  ExecuteBatchParams,
  TransactionResult,
  ProxyInfo,
  WorldIdConfig,
  GlobalLimits,
} from './types.js';

/**
 * ClawProxy SDK - AI Agent Wallet with World ID Verification
 *
 * @example
 * ```ts
 * import { ClawProxy } from '@clawproxy/sdk';
 * import { createPublicClient, createWalletClient, http } from 'viem';
 * import { worldchain } from 'viem/chains';
 *
 * const publicClient = createPublicClient({ chain: worldchain, transport: http() });
 * const walletClient = createWalletClient({ chain: worldchain, transport: http() });
 *
 * const proxy = new ClawProxy({
 *   address: '0x...',
 *   publicClient,
 *   walletClient,
 * });
 *
 * // Create session key for AI agent
 * await proxy.createSessionKey({
 *   key: agentAddress,
 *   duration: 86400n, // 1 day
 *   dailyLimit: parseEther('0.1'),
 * });
 *
 * // Execute transaction
 * await proxy.execute({
 *   to: targetAddress,
 *   value: parseEther('0.01'),
 *   data: '0x',
 * });
 * ```
 */
export class ClawProxy {
  public readonly address: Address;
  public readonly publicClient: PublicClient;
  public readonly walletClient?: WalletClient;
  public readonly chain?: Chain;

  constructor(config: ClawProxyConfig) {
    this.address = config.address;
    this.publicClient = config.publicClient;
    this.walletClient = config.walletClient;
    this.chain = config.publicClient.chain;
  }

  // ============================================================================
  // Read Functions - Proxy Info
  // ============================================================================

  /**
   * Get contract owner
   */
  async owner(): Promise<Address> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'owner',
    }) as Promise<Address>;
  }

  /**
   * Get transaction nonce
   */
  async nonce(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'nonce',
    }) as Promise<bigint>;
  }

  /**
   * Check if contract is paused
   */
  async paused(): Promise<boolean> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'paused',
    }) as Promise<boolean>;
  }

  /**
   * Get contract balance
   */
  async getBalance(): Promise<bigint> {
    return this.publicClient.getBalance({ address: this.address });
  }

  /**
   * Get formatted balance in ETH
   */
  async getFormattedBalance(): Promise<string> {
    const balance = await this.getBalance();
    return formatEther(balance);
  }

  /**
   * Get proxy info summary
   */
  async getProxyInfo(): Promise<ProxyInfo> {
    const [owner, isWorldIdVerified, nonce, paused] = await Promise.all([
      this.owner(),
      this.isWorldIdVerified(),
      this.nonce(),
      this.paused(),
    ]);
    return { owner, isWorldIdVerified, nonce, paused };
  }

  // ============================================================================
  // Read Functions - World ID
  // ============================================================================

  /**
   * Get World ID contract address
   */
  async worldId(): Promise<Address> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'worldId',
    }) as Promise<Address>;
  }

  /**
   * Get World ID group ID
   */
  async groupId(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'groupId',
    }) as Promise<bigint>;
  }

  /**
   * Get external nullifier
   */
  async externalNullifier(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'externalNullifier',
    }) as Promise<bigint>;
  }

  /**
   * Check if World ID is verified
   */
  async isWorldIdVerified(): Promise<boolean> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'isWorldIdVerified',
    }) as Promise<boolean>;
  }

  /**
   * Get stored nullifier hash
   */
  async nullifierHash(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'nullifierHash',
    }) as Promise<bigint>;
  }

  /**
   * Get World ID configuration summary
   */
  async getWorldIdConfig(): Promise<WorldIdConfig> {
    const [worldId, groupId, externalNullifier, isVerified, nullifierHash] =
      await Promise.all([
        this.worldId(),
        this.groupId(),
        this.externalNullifier(),
        this.isWorldIdVerified(),
        this.nullifierHash(),
      ]);
    return { worldId, groupId, externalNullifier, isVerified, nullifierHash };
  }

  // ============================================================================
  // Read Functions - Session Keys
  // ============================================================================

  /**
   * Get all session key addresses
   */
  async getSessionKeys(): Promise<Address[]> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'getSessionKeys',
    }) as Promise<Address[]>;
  }

  /**
   * Get session key details
   */
  async getSessionKeyDetails(key: Address): Promise<SessionKey> {
    const result = await this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'getSessionKeyDetails',
      args: [key],
    });

    const data = result as {
      key: Address;
      expiresAt: bigint;
      dailyLimit: bigint;
      spentToday: bigint;
      lastResetTime: bigint;
      active: boolean;
    };

    return {
      key: data.key,
      expiresAt: data.expiresAt,
      dailyLimit: data.dailyLimit,
      spentToday: data.spentToday,
      lastResetTime: data.lastResetTime,
      active: data.active,
    };
  }

  /**
   * Check if session key is valid
   */
  async isValidSessionKey(key: Address): Promise<boolean> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'isValidSessionKey',
      args: [key],
    }) as Promise<boolean>;
  }

  /**
   * Get remaining daily allowance for session key
   */
  async getRemainingAllowance(key: Address): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'getRemainingAllowance',
      args: [key],
    }) as Promise<bigint>;
  }

  /**
   * Get all active session keys with details
   */
  async getActiveSessionKeys(): Promise<SessionKey[]> {
    const keys = await this.getSessionKeys();
    const details = await Promise.all(
      keys.map((key) => this.getSessionKeyDetails(key))
    );
    return details.filter(
      (sk) => sk.active && sk.expiresAt > BigInt(Math.floor(Date.now() / 1000))
    );
  }

  // ============================================================================
  // Read Functions - Global Limits
  // ============================================================================

  /**
   * Get global daily limit
   */
  async globalDailyLimit(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'globalDailyLimit',
    }) as Promise<bigint>;
  }

  /**
   * Get global amount spent today
   */
  async globalSpentToday(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'globalSpentToday',
    }) as Promise<bigint>;
  }

  /**
   * Get global last reset time
   */
  async globalLastResetTime(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'globalLastResetTime',
    }) as Promise<bigint>;
  }

  /**
   * Get global limits summary
   */
  async getGlobalLimits(): Promise<GlobalLimits> {
    const [dailyLimit, spentToday, lastResetTime] = await Promise.all([
      this.globalDailyLimit(),
      this.globalSpentToday(),
      this.globalLastResetTime(),
    ]);
    return { dailyLimit, spentToday, lastResetTime };
  }

  /**
   * Get remaining global allowance
   */
  async getGlobalRemainingAllowance(): Promise<bigint> {
    const [dailyLimit, spentToday] = await Promise.all([
      this.globalDailyLimit(),
      this.globalSpentToday(),
    ]);
    if (spentToday >= dailyLimit) return 0n;
    return dailyLimit - spentToday;
  }

  // ============================================================================
  // Write Functions - World ID
  // ============================================================================

  private ensureWalletClient(): WalletClient {
    if (!this.walletClient) {
      throw new Error('WalletClient is required for write operations');
    }
    return this.walletClient;
  }

  /**
   * Verify ownership with World ID proof
   */
  async verifyWithWorldId(proof: WorldIdProof): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'verifyWithWorldId',
      args: [proof.root, proof.nullifierHash, proof.proof],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  // ============================================================================
  // Write Functions - Session Keys
  // ============================================================================

  /**
   * Create a new session key for AI agent
   */
  async createSessionKey(
    params: CreateSessionKeyParams
  ): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'createSessionKey',
      args: [params.key, params.duration, params.dailyLimit],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Revoke a session key
   */
  async revokeSessionKey(key: Address): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'revokeSessionKey',
      args: [key],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  // ============================================================================
  // Write Functions - Transaction Execution
  // ============================================================================

  /**
   * Execute a single transaction
   */
  async execute(params: ExecuteParams): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'execute',
      args: [params.to, params.value, params.data],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Execute a simple ETH transfer
   */
  async transfer(to: Address, amount: bigint): Promise<TransactionResult> {
    return this.execute({
      to,
      value: amount,
      data: '0x' as Hex,
    });
  }

  /**
   * Execute a simple ETH transfer with human-readable amount
   */
  async transferEth(to: Address, ethAmount: string): Promise<TransactionResult> {
    return this.transfer(to, parseEther(ethAmount));
  }

  /**
   * Execute batch transactions
   */
  async executeBatch(params: ExecuteBatchParams): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'executeBatch',
      args: [params.targets, params.values, params.datas],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  // ============================================================================
  // Write Functions - Admin
  // ============================================================================

  /**
   * Set global daily limit (owner only)
   */
  async setGlobalDailyLimit(newLimit: bigint): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'setGlobalDailyLimit',
      args: [newLimit],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Withdraw funds (owner only)
   */
  async withdraw(to: Address, amount: bigint): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'withdraw',
      args: [to, amount],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Pause contract (owner only)
   */
  async pause(): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'pause',
      args: [],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Unpause contract (owner only)
   */
  async unpause(): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'unpause',
      args: [],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Transfer ownership (owner only)
   */
  async transferOwnership(newOwner: Address): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'transferOwnership',
      args: [newOwner],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  /**
   * Renounce ownership (owner only - irreversible!)
   */
  async renounceOwnership(): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAWPROXY_ABI,
      functionName: 'renounceOwnership',
      args: [],
      account,
      chain: this.chain,
    });

    return {
      hash,
      wait: async () => {
        await this.publicClient.waitForTransactionReceipt({ hash });
      },
    };
  }

  // ============================================================================
  // Utility Functions
  // ============================================================================

  /**
   * Encode function call data for execute
   */
  encodeCall(
    abi: readonly unknown[],
    functionName: string,
    args: unknown[]
  ): Hex {
    return encodeFunctionData({ abi, functionName, args } as Parameters<typeof encodeFunctionData>[0]);
  }
}
