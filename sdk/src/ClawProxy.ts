import {
  type Address,
  type PublicClient,
  type WalletClient,
  type Chain,
  formatUnits,
  parseUnits,
} from 'viem';

import {
  type ClawProxyConfig,
  type TokenInfo,
  type ProxyInfo,
  type TransferParams,
  type ApproveParams,
  type TransferFromParams,
  type TransactionResult,
  CLAW_PROXY_ABI,
} from './types.js';

/**
 * ClawProxy SDK - Main class for interacting with ClawProxy contracts
 */
export class ClawProxy {
  public readonly address: Address;
  public readonly publicClient: PublicClient;
  public readonly walletClient?: WalletClient;
  public readonly chain?: Chain;

  private _decimals?: number;

  constructor(config: ClawProxyConfig) {
    this.address = config.address;
    this.publicClient = config.publicClient;
    this.walletClient = config.walletClient;
    this.chain = config.publicClient.chain;
  }

  // ============================================================================
  // Read Functions - Token Info
  // ============================================================================

  /**
   * Get token name
   */
  async name(): Promise<string> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'name',
    }) as Promise<string>;
  }

  /**
   * Get token symbol
   */
  async symbol(): Promise<string> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'symbol',
    }) as Promise<string>;
  }

  /**
   * Get token decimals
   */
  async decimals(): Promise<number> {
    if (this._decimals === undefined) {
      this._decimals = await this.publicClient.readContract({
        address: this.address,
        abi: CLAW_PROXY_ABI,
        functionName: 'decimals',
      }) as number;
    }
    return this._decimals;
  }

  /**
   * Get total supply
   */
  async totalSupply(): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'totalSupply',
    }) as Promise<bigint>;
  }

  /**
   * Get all token info at once
   */
  async getTokenInfo(): Promise<TokenInfo> {
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      this.name(),
      this.symbol(),
      this.decimals(),
      this.totalSupply(),
    ]);

    return { name, symbol, decimals, totalSupply };
  }

  // ============================================================================
  // Read Functions - Balances & Allowances
  // ============================================================================

  /**
   * Get balance of an account
   */
  async balanceOf(account: Address): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'balanceOf',
      args: [account],
    }) as Promise<bigint>;
  }

  /**
   * Get formatted balance (with decimals applied)
   */
  async formattedBalanceOf(account: Address): Promise<string> {
    const [balance, decimals] = await Promise.all([
      this.balanceOf(account),
      this.decimals(),
    ]);
    return formatUnits(balance, decimals);
  }

  /**
   * Get allowance
   */
  async allowance(owner: Address, spender: Address): Promise<bigint> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'allowance',
      args: [owner, spender],
    }) as Promise<bigint>;
  }

  // ============================================================================
  // Read Functions - Proxy Info
  // ============================================================================

  /**
   * Get implementation address (for upgradeable proxies)
   */
  async implementation(): Promise<Address> {
    try {
      return await this.publicClient.readContract({
        address: this.address,
        abi: CLAW_PROXY_ABI,
        functionName: 'implementation',
      }) as Address;
    } catch {
      // If no implementation function, return zero address
      return '0x0000000000000000000000000000000000000000';
    }
  }

  /**
   * Get admin address
   */
  async admin(): Promise<Address> {
    try {
      return await this.publicClient.readContract({
        address: this.address,
        abi: CLAW_PROXY_ABI,
        functionName: 'admin',
      }) as Address;
    } catch {
      return '0x0000000000000000000000000000000000000000';
    }
  }

  /**
   * Get owner address
   */
  async owner(): Promise<Address> {
    return this.publicClient.readContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'owner',
    }) as Promise<Address>;
  }

  /**
   * Get all proxy info at once
   */
  async getProxyInfo(): Promise<ProxyInfo> {
    const [implementation, admin, owner] = await Promise.all([
      this.implementation(),
      this.admin(),
      this.owner(),
    ]);

    return { implementation, admin, owner };
  }

  // ============================================================================
  // Write Functions - Token Operations
  // ============================================================================

  private ensureWalletClient(): WalletClient {
    if (!this.walletClient) {
      throw new Error('WalletClient is required for write operations');
    }
    return this.walletClient;
  }

  /**
   * Transfer tokens
   */
  async transfer(params: TransferParams): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'transfer',
      args: [params.to, params.amount],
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
   * Transfer tokens with human-readable amount
   */
  async transferFormatted(to: Address, amount: string): Promise<TransactionResult> {
    const decimals = await this.decimals();
    const parsedAmount = parseUnits(amount, decimals);
    return this.transfer({ to, amount: parsedAmount });
  }

  /**
   * Approve spender
   */
  async approve(params: ApproveParams): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'approve',
      args: [params.spender, params.amount],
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
   * Transfer from another account (requires allowance)
   */
  async transferFrom(params: TransferFromParams): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'transferFrom',
      args: [params.from, params.to, params.amount],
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
  // Write Functions - Proxy Operations
  // ============================================================================

  /**
   * Upgrade implementation (admin only)
   */
  async upgradeTo(newImplementation: Address): Promise<TransactionResult> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const hash = await walletClient.writeContract({
      address: this.address,
      abi: CLAW_PROXY_ABI,
      functionName: 'upgradeTo',
      args: [newImplementation],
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
      abi: CLAW_PROXY_ABI,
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

  // ============================================================================
  // Utility Functions
  // ============================================================================

  /**
   * Parse amount with token decimals
   */
  async parseAmount(amount: string): Promise<bigint> {
    const decimals = await this.decimals();
    return parseUnits(amount, decimals);
  }

  /**
   * Format amount with token decimals
   */
  async formatAmount(amount: bigint): Promise<string> {
    const decimals = await this.decimals();
    return formatUnits(amount, decimals);
  }
}
