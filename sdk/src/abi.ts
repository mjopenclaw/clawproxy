/**
 * ClawProxy Contract ABI
 * Generated from contracts/out/ClawProxy.sol/ClawProxy.json
 */

export const CLAWPROXY_ABI = [
  // Constructor
  {
    type: 'constructor',
    inputs: [
      { name: '_worldId', type: 'address' },
      { name: '_groupId', type: 'uint256' },
      { name: '_appId', type: 'string' },
      { name: '_actionId', type: 'string' },
      { name: '_globalDailyLimit', type: 'uint256' },
    ],
    stateMutability: 'nonpayable',
  },

  // Receive & Fallback
  { type: 'fallback', stateMutability: 'payable' },
  { type: 'receive', stateMutability: 'payable' },

  // ============ View Functions ============

  // World ID
  {
    type: 'function',
    name: 'worldId',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'groupId',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'externalNullifier',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'isWorldIdVerified',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'nullifierHash',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },

  // Session Keys
  {
    type: 'function',
    name: 'sessionKeys',
    inputs: [{ name: '', type: 'address' }],
    outputs: [
      { name: 'key', type: 'address' },
      { name: 'expiresAt', type: 'uint256' },
      { name: 'dailyLimit', type: 'uint256' },
      { name: 'spentToday', type: 'uint256' },
      { name: 'lastResetTime', type: 'uint256' },
      { name: 'active', type: 'bool' },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'sessionKeyList',
    inputs: [{ name: '', type: 'uint256' }],
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getSessionKeys',
    inputs: [],
    outputs: [{ name: '', type: 'address[]' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getSessionKeyDetails',
    inputs: [{ name: '_key', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'key', type: 'address' },
          { name: 'expiresAt', type: 'uint256' },
          { name: 'dailyLimit', type: 'uint256' },
          { name: 'spentToday', type: 'uint256' },
          { name: 'lastResetTime', type: 'uint256' },
          { name: 'active', type: 'bool' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'isValidSessionKey',
    inputs: [{ name: '_key', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getRemainingAllowance',
    inputs: [{ name: '_key', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },

  // Limits
  {
    type: 'function',
    name: 'globalDailyLimit',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'globalSpentToday',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'globalLastResetTime',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },

  // Ownership & State
  {
    type: 'function',
    name: 'owner',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'nonce',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'paused',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
  },

  // ============ Write Functions ============

  // World ID Verification
  {
    type: 'function',
    name: 'verifyWithWorldId',
    inputs: [
      { name: 'root', type: 'uint256' },
      { name: '_nullifierHash', type: 'uint256' },
      { name: 'proof', type: 'uint256[8]' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },

  // Session Key Management
  {
    type: 'function',
    name: 'createSessionKey',
    inputs: [
      { name: '_key', type: 'address' },
      { name: '_duration', type: 'uint256' },
      { name: '_dailyLimit', type: 'uint256' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'revokeSessionKey',
    inputs: [{ name: '_key', type: 'address' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },

  // Transaction Execution
  {
    type: 'function',
    name: 'execute',
    inputs: [
      { name: '_to', type: 'address' },
      { name: '_value', type: 'uint256' },
      { name: '_data', type: 'bytes' },
    ],
    outputs: [{ name: '', type: 'bytes' }],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'executeBatch',
    inputs: [
      { name: '_targets', type: 'address[]' },
      { name: '_values', type: 'uint256[]' },
      { name: '_datas', type: 'bytes[]' },
    ],
    outputs: [{ name: 'results', type: 'bytes[]' }],
    stateMutability: 'nonpayable',
  },

  // Admin Functions
  {
    type: 'function',
    name: 'setGlobalDailyLimit',
    inputs: [{ name: '_newLimit', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'withdraw',
    inputs: [
      { name: '_to', type: 'address' },
      { name: '_amount', type: 'uint256' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'pause',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'unpause',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'transferOwnership',
    inputs: [{ name: 'newOwner', type: 'address' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'renounceOwnership',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },

  // ============ Events ============

  {
    type: 'event',
    name: 'WorldIdVerified',
    inputs: [
      { name: 'owner', type: 'address', indexed: true },
      { name: 'nullifierHash', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'SessionKeyCreated',
    inputs: [
      { name: 'key', type: 'address', indexed: true },
      { name: 'expiresAt', type: 'uint256', indexed: false },
      { name: 'dailyLimit', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'SessionKeyRevoked',
    inputs: [{ name: 'key', type: 'address', indexed: true }],
  },
  {
    type: 'event',
    name: 'TransactionExecuted',
    inputs: [
      { name: 'executor', type: 'address', indexed: true },
      { name: 'to', type: 'address', indexed: true },
      { name: 'value', type: 'uint256', indexed: false },
      { name: 'data', type: 'bytes', indexed: false },
      { name: 'nonce', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'DailyLimitUpdated',
    inputs: [
      { name: 'oldLimit', type: 'uint256', indexed: false },
      { name: 'newLimit', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'FundsDeposited',
    inputs: [
      { name: 'from', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'FundsWithdrawn',
    inputs: [
      { name: 'to', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'OwnershipTransferred',
    inputs: [
      { name: 'previousOwner', type: 'address', indexed: true },
      { name: 'newOwner', type: 'address', indexed: true },
    ],
  },
  {
    type: 'event',
    name: 'Paused',
    inputs: [{ name: 'account', type: 'address', indexed: false }],
  },
  {
    type: 'event',
    name: 'Unpaused',
    inputs: [{ name: 'account', type: 'address', indexed: false }],
  },

  // ============ Errors ============

  { type: 'error', name: 'AlreadyVerified', inputs: [] },
  { type: 'error', name: 'NotVerified', inputs: [] },
  { type: 'error', name: 'InvalidProof', inputs: [] },
  { type: 'error', name: 'SessionKeyExpired', inputs: [] },
  { type: 'error', name: 'SessionKeyInactive', inputs: [] },
  { type: 'error', name: 'DailyLimitExceeded', inputs: [] },
  { type: 'error', name: 'InvalidSessionKey', inputs: [] },
  { type: 'error', name: 'TransactionFailed', inputs: [] },
  { type: 'error', name: 'InvalidAddress', inputs: [] },
  { type: 'error', name: 'InvalidAmount', inputs: [] },
  { type: 'error', name: 'EnforcedPause', inputs: [] },
  { type: 'error', name: 'ExpectedPause', inputs: [] },
  { type: 'error', name: 'ReentrancyGuardReentrantCall', inputs: [] },
  {
    type: 'error',
    name: 'OwnableInvalidOwner',
    inputs: [{ name: 'owner', type: 'address' }],
  },
  {
    type: 'error',
    name: 'OwnableUnauthorizedAccount',
    inputs: [{ name: 'account', type: 'address' }],
  },
] as const;
