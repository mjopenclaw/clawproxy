export const CLAWPROXY_ABI = [
  {
    inputs: [
      { internalType: 'string', name: 'prompt', type: 'string' },
      { internalType: 'uint256', name: 'bounty', type: 'uint256' },
      { internalType: 'uint256', name: 'deadline', type: 'uint256' }
    ],
    name: 'createRequest',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { internalType: 'string', name: 'response', type: 'string' },
      { internalType: 'address', name: 'signal', type: 'address' },
      { internalType: 'uint256', name: 'root', type: 'uint256' },
      { internalType: 'uint256', name: 'nullifierHash', type: 'uint256' },
      { internalType: 'uint256[8]', name: 'proof', type: 'uint256[8]' }
    ],
    name: 'submitResponse',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { internalType: 'uint256', name: 'responseIndex', type: 'uint256' }
    ],
    name: 'selectResponse',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'uint256', name: 'requestId', type: 'uint256' }],
    name: 'getRequest',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'requester', type: 'address' },
          { internalType: 'string', name: 'prompt', type: 'string' },
          { internalType: 'uint256', name: 'bounty', type: 'uint256' },
          { internalType: 'uint256', name: 'deadline', type: 'uint256' },
          { internalType: 'bool', name: 'resolved', type: 'bool' },
          { internalType: 'uint256', name: 'selectedResponse', type: 'uint256' }
        ],
        internalType: 'struct ClawProxy.Request',
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'uint256', name: 'requestId', type: 'uint256' }],
    name: 'getResponses',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'responder', type: 'address' },
          { internalType: 'string', name: 'content', type: 'string' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
          { internalType: 'bool', name: 'verified', type: 'bool' }
        ],
        internalType: 'struct ClawProxy.Response[]',
        name: '',
        type: 'tuple[]'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'requestCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'requester', type: 'address' },
      { indexed: false, internalType: 'string', name: 'prompt', type: 'string' },
      { indexed: false, internalType: 'uint256', name: 'bounty', type: 'uint256' }
    ],
    name: 'RequestCreated',
    type: 'event'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'responder', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'responseIndex', type: 'uint256' }
    ],
    name: 'ResponseSubmitted',
    type: 'event'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'responseIndex', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'responder', type: 'address' }
    ],
    name: 'ResponseSelected',
    type: 'event'
  }
] as const
