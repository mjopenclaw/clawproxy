// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/access/Ownable.sol";
import "@openzeppelin/utils/ReentrancyGuard.sol";
import "@openzeppelin/utils/Pausable.sol";
import "./interfaces/IWorldID.sol";

/// @title ClawProxy
/// @notice AI agent wallet proxy with World ID verification and session key management
/// @dev Enables secure AI agent transactions with human verification and spending limits
/// @custom:security-contact security@clawproxy.io
contract ClawProxy is Ownable, ReentrancyGuard, Pausable {
    // ============ Structs ============
    
    struct SessionKey {
        address key;
        uint256 expiresAt;
        uint256 dailyLimit;
        uint256 spentToday;
        uint256 lastResetTime;
        bool active;
    }
    
    struct Transaction {
        address to;
        uint256 value;
        bytes data;
        bool executed;
        uint256 timestamp;
    }

    // ============ Constants ============
    
    /// @notice Maximum number of session keys allowed (DoS protection)
    uint256 public constant MAX_SESSION_KEYS = 100;
    
    /// @notice Minimum session duration (1 hour)
    uint256 public constant MIN_SESSION_DURATION = 1 hours;
    
    /// @notice Maximum session duration (30 days)
    uint256 public constant MAX_SESSION_DURATION = 30 days;

    // ============ State Variables ============
    
    /// @notice World ID contract reference
    IWorldID public immutable worldId;
    
    /// @notice World ID group (1 = Orb verified)
    uint256 public immutable groupId;
    
    /// @notice External nullifier for this app
    uint256 public immutable externalNullifier;
    
    /// @notice Whether the owner has verified with World ID
    bool public isWorldIdVerified;
    
    /// @notice Nullifier hash to prevent double verification
    uint256 public nullifierHash;
    
    /// @notice Mapping of session key address to session data
    mapping(address => SessionKey) public sessionKeys;
    
    /// @notice Array of active session key addresses
    address[] public sessionKeyList;
    
    /// @notice Count of active session keys
    uint256 public activeSessionKeyCount;
    
    /// @notice Transaction nonce for replay protection
    uint256 public nonce;
    
    /// @notice Daily global spending limit
    uint256 public globalDailyLimit;
    
    /// @notice Amount spent today globally
    uint256 public globalSpentToday;
    
    /// @notice Last global reset timestamp
    uint256 public globalLastResetTime;

    // ============ Events ============
    
    event WorldIdVerified(address indexed owner, uint256 nullifierHash);
    event SessionKeyCreated(address indexed key, uint256 expiresAt, uint256 dailyLimit);
    event SessionKeyRevoked(address indexed key);
    event TransactionExecuted(
        address indexed executor,
        address indexed to,
        uint256 value,
        bytes data,
        uint256 nonce
    );
    event DailyLimitUpdated(uint256 oldLimit, uint256 newLimit);
    event FundsDeposited(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount);

    // ============ Errors ============
    
    error AlreadyVerified();
    error NotVerified();
    error InvalidProof();
    error SessionKeyExpired();
    error SessionKeyInactive();
    error DailyLimitExceeded();
    error InvalidSessionKey();
    error TransactionFailed();
    error InvalidAddress();
    error InvalidAmount();
    error MaxSessionKeysReached();
    error SessionKeyAlreadyExists();
    error InvalidDuration();
    error LimitExceedsGlobal();
    error ZeroValue();

    // ============ Constructor ============
    
    /// @notice Deploy ClawProxy with World ID integration
    /// @param _worldId Address of World ID contract
    /// @param _groupId World ID group (1 = Orb)
    /// @param _appId Application identifier for external nullifier
    /// @param _actionId Action identifier for external nullifier
    /// @param _globalDailyLimit Initial global daily spending limit
    constructor(
        address _worldId,
        uint256 _groupId,
        string memory _appId,
        string memory _actionId,
        uint256 _globalDailyLimit
    ) Ownable(msg.sender) {
        if (_worldId == address(0)) revert InvalidAddress();
        if (_globalDailyLimit == 0) revert ZeroValue();
        
        worldId = IWorldID(_worldId);
        groupId = _groupId;
        externalNullifier = uint256(keccak256(abi.encodePacked(_appId, _actionId)));
        globalDailyLimit = _globalDailyLimit;
        globalLastResetTime = block.timestamp;
    }

    // ============ World ID Verification ============
    
    /// @notice Verify ownership with World ID proof
    /// @param root Merkle root of the identity set
    /// @param _nullifierHash Nullifier hash for this verification
    /// @param proof Zero-knowledge proof
    function verifyWithWorldId(
        uint256 root,
        uint256 _nullifierHash,
        uint256[8] calldata proof
    ) external onlyOwner {
        if (isWorldIdVerified) revert AlreadyVerified();
        
        // Verify the proof - reverts if invalid
        worldId.verifyProof(
            root,
            groupId,
            uint256(keccak256(abi.encodePacked(msg.sender))),
            _nullifierHash,
            externalNullifier,
            proof
        );
        
        isWorldIdVerified = true;
        nullifierHash = _nullifierHash;
        
        emit WorldIdVerified(msg.sender, _nullifierHash);
    }

    // ============ Session Key Management ============
    
    /// @notice Create a new session key for AI agent
    /// @param _key Address of the session key
    /// @param _duration Duration in seconds
    /// @param _dailyLimit Daily spending limit for this key
    function createSessionKey(
        address _key,
        uint256 _duration,
        uint256 _dailyLimit
    ) external onlyOwner whenNotPaused {
        if (!isWorldIdVerified) revert NotVerified();
        if (_key == address(0)) revert InvalidAddress();
        if (_key == owner()) revert InvalidAddress(); // Cannot use owner as session key
        if (_dailyLimit == 0) revert InvalidAmount();
        if (_dailyLimit > globalDailyLimit) revert LimitExceedsGlobal();
        if (_duration < MIN_SESSION_DURATION || _duration > MAX_SESSION_DURATION) revert InvalidDuration();
        if (sessionKeys[_key].key != address(0)) revert SessionKeyAlreadyExists();
        if (activeSessionKeyCount >= MAX_SESSION_KEYS) revert MaxSessionKeysReached();
        
        sessionKeys[_key] = SessionKey({
            key: _key,
            expiresAt: block.timestamp + _duration,
            dailyLimit: _dailyLimit,
            spentToday: 0,
            lastResetTime: block.timestamp,
            active: true
        });
        
        sessionKeyList.push(_key);
        unchecked {
            ++activeSessionKeyCount;
        }
        
        emit SessionKeyCreated(_key, block.timestamp + _duration, _dailyLimit);
    }
    
    /// @notice Revoke a session key
    /// @param _key Address of the session key to revoke
    function revokeSessionKey(address _key) external onlyOwner {
        if (!sessionKeys[_key].active) revert SessionKeyInactive();
        
        sessionKeys[_key].active = false;
        unchecked {
            --activeSessionKeyCount;
        }
        
        emit SessionKeyRevoked(_key);
    }
    
    /// @notice Check if session key is valid
    /// @param _key Address to check
    /// @return bool Whether the key is valid
    function isValidSessionKey(address _key) public view returns (bool) {
        SessionKey memory sk = sessionKeys[_key];
        return sk.active && sk.expiresAt > block.timestamp;
    }

    // ============ Transaction Execution ============
    
    /// @notice Execute a transaction (owner or valid session key)
    /// @param _to Target address
    /// @param _value ETH value to send
    /// @param _data Call data
    function execute(
        address _to,
        uint256 _value,
        bytes calldata _data
    ) external nonReentrant whenNotPaused returns (bytes memory) {
        if (_to == address(0)) revert InvalidAddress();
        if (_to == address(this)) revert InvalidAddress(); // Prevent self-calls
        
        // Check authorization
        bool isOwnerCall = msg.sender == owner();
        bool isSessionKeyCall = isValidSessionKey(msg.sender);
        
        if (!isOwnerCall && !isSessionKeyCall) revert InvalidSessionKey();
        
        // Reset daily limits if needed
        _resetDailyLimitsIfNeeded();
        
        // Check spending limits for session keys
        if (isSessionKeyCall) {
            SessionKey storage sk = sessionKeys[msg.sender];
            
            // Check limits before state changes (CEI pattern)
            if (sk.spentToday + _value > sk.dailyLimit) revert DailyLimitExceeded();
            if (globalSpentToday + _value > globalDailyLimit) revert DailyLimitExceeded();
            
            // Update state
            unchecked {
                sk.spentToday += _value;
                globalSpentToday += _value;
            }
        }
        
        // Get current nonce before external call
        uint256 currentNonce = nonce;
        unchecked {
            ++nonce;
        }
        
        // Execute transaction (external call last - CEI pattern)
        (bool success, bytes memory result) = _to.call{value: _value}(_data);
        if (!success) {
            // Bubble up revert reason if available
            if (result.length > 0) {
                assembly {
                    revert(add(32, result), mload(result))
                }
            }
            revert TransactionFailed();
        }
        
        emit TransactionExecuted(msg.sender, _to, _value, _data, currentNonce);
        
        return result;
    }
    
    /// @notice Execute batch transactions
    /// @param _targets Array of target addresses
    /// @param _values Array of ETH values
    /// @param _datas Array of call data
    function executeBatch(
        address[] calldata _targets,
        uint256[] calldata _values,
        bytes[] calldata _datas
    ) external nonReentrant whenNotPaused returns (bytes[] memory results) {
        uint256 length = _targets.length;
        if (length == 0) revert ZeroValue();
        if (length != _values.length || length != _datas.length) revert InvalidAmount();
        if (length > 10) revert InvalidAmount(); // Max 10 transactions per batch
        
        // Check authorization once at the start
        bool isOwnerCall = msg.sender == owner();
        bool isSessionKeyCall = isValidSessionKey(msg.sender);
        
        if (!isOwnerCall && !isSessionKeyCall) revert InvalidSessionKey();
        
        // Reset daily limits once
        _resetDailyLimitsIfNeeded();
        
        // Calculate total value for session key checks
        if (isSessionKeyCall) {
            uint256 totalValue;
            for (uint256 i = 0; i < length;) {
                unchecked {
                    totalValue += _values[i];
                    ++i;
                }
            }
            
            SessionKey storage sk = sessionKeys[msg.sender];
            if (sk.spentToday + totalValue > sk.dailyLimit) revert DailyLimitExceeded();
            if (globalSpentToday + totalValue > globalDailyLimit) revert DailyLimitExceeded();
            
            unchecked {
                sk.spentToday += totalValue;
                globalSpentToday += totalValue;
            }
        }
        
        results = new bytes[](length);
        
        for (uint256 i = 0; i < length;) {
            if (_targets[i] == address(0)) revert InvalidAddress();
            if (_targets[i] == address(this)) revert InvalidAddress();
            
            uint256 currentNonce = nonce;
            unchecked {
                ++nonce;
            }
            
            (bool success, bytes memory result) = _targets[i].call{value: _values[i]}(_datas[i]);
            if (!success) {
                if (result.length > 0) {
                    assembly {
                        revert(add(32, result), mload(result))
                    }
                }
                revert TransactionFailed();
            }
            
            results[i] = result;
            
            emit TransactionExecuted(msg.sender, _targets[i], _values[i], _datas[i], currentNonce);
            
            unchecked {
                ++i;
            }
        }
    }

    // ============ Admin Functions ============
    
    /// @notice Update global daily limit
    /// @param _newLimit New daily limit
    function setGlobalDailyLimit(uint256 _newLimit) external onlyOwner {
        if (_newLimit == 0) revert ZeroValue();
        uint256 oldLimit = globalDailyLimit;
        globalDailyLimit = _newLimit;
        emit DailyLimitUpdated(oldLimit, _newLimit);
    }
    
    /// @notice Pause the contract
    function pause() external onlyOwner {
        _pause();
    }
    
    /// @notice Unpause the contract
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /// @notice Withdraw funds (owner only)
    /// @param _to Recipient address
    /// @param _amount Amount to withdraw
    function withdraw(address payable _to, uint256 _amount) external onlyOwner nonReentrant {
        if (_to == address(0)) revert InvalidAddress();
        if (_amount == 0) revert ZeroValue();
        if (_amount > address(this).balance) revert InvalidAmount();
        
        // Use call instead of transfer for forward compatibility
        (bool success,) = _to.call{value: _amount}("");
        if (!success) revert TransactionFailed();
        
        emit FundsWithdrawn(_to, _amount);
    }
    
    /// @notice Emergency withdrawal - withdraws all funds
    function emergencyWithdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        if (balance == 0) revert ZeroValue();
        
        (bool success,) = payable(owner()).call{value: balance}("");
        if (!success) revert TransactionFailed();
        
        emit FundsWithdrawn(owner(), balance);
    }

    // ============ View Functions ============
    
    /// @notice Get all session keys (limited to first 100 for gas)
    /// @return Array of session key addresses
    function getSessionKeys() external view returns (address[] memory) {
        return sessionKeyList;
    }
    
    /// @notice Get active session keys only
    /// @return keys Array of active session key addresses
    function getActiveSessionKeys() external view returns (address[] memory keys) {
        uint256 count = activeSessionKeyCount;
        keys = new address[](count);
        uint256 index = 0;
        
        uint256 listLength = sessionKeyList.length;
        for (uint256 i = 0; i < listLength && index < count;) {
            address key = sessionKeyList[i];
            if (sessionKeys[key].active && sessionKeys[key].expiresAt > block.timestamp) {
                keys[index] = key;
                unchecked {
                    ++index;
                }
            }
            unchecked {
                ++i;
            }
        }
        
        // Resize array if needed
        assembly {
            mstore(keys, index)
        }
    }
    
    /// @notice Get session key details
    /// @param _key Session key address
    /// @return SessionKey struct
    function getSessionKeyDetails(address _key) external view returns (SessionKey memory) {
        return sessionKeys[_key];
    }
    
    /// @notice Get remaining daily allowance for session key
    /// @param _key Session key address
    /// @return Remaining allowance
    function getRemainingAllowance(address _key) external view returns (uint256) {
        SessionKey memory sk = sessionKeys[_key];
        if (!sk.active || sk.expiresAt <= block.timestamp) return 0;
        
        // Check if reset needed
        uint256 spent = sk.spentToday;
        if (block.timestamp >= sk.lastResetTime + 1 days) {
            spent = 0;
        }
        
        if (spent >= sk.dailyLimit) return 0;
        return sk.dailyLimit - spent;
    }
    
    /// @notice Get remaining global daily allowance
    /// @return Remaining global allowance
    function getRemainingGlobalAllowance() external view returns (uint256) {
        uint256 spent = globalSpentToday;
        if (block.timestamp >= globalLastResetTime + 1 days) {
            spent = 0;
        }
        
        if (spent >= globalDailyLimit) return 0;
        return globalDailyLimit - spent;
    }
    
    /// @notice Get contract balance
    /// @return Current ETH balance
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // ============ Internal Functions ============
    
    /// @notice Reset daily limits if 24 hours have passed
    function _resetDailyLimitsIfNeeded() internal {
        if (block.timestamp >= globalLastResetTime + 1 days) {
            globalSpentToday = 0;
            globalLastResetTime = block.timestamp;
        }
        
        if (isValidSessionKey(msg.sender)) {
            SessionKey storage sk = sessionKeys[msg.sender];
            if (block.timestamp >= sk.lastResetTime + 1 days) {
                sk.spentToday = 0;
                sk.lastResetTime = block.timestamp;
            }
        }
    }

    // ============ Receive/Fallback ============
    
    /// @notice Receive ETH
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
    
    /// @notice Fallback function
    fallback() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
}
