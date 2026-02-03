// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {ClawProxy} from "../src/ClawProxy.sol";
import {IWorldID} from "../src/interfaces/IWorldID.sol";

/// @title MockWorldID
/// @notice Mock World ID contract for testing
contract MockWorldID is IWorldID {
    bool public shouldRevert;
    
    function setRevert(bool _shouldRevert) external {
        shouldRevert = _shouldRevert;
    }
    
    function verifyProof(
        uint256,
        uint256,
        uint256,
        uint256,
        uint256,
        uint256[8] calldata
    ) external view override {
        require(!shouldRevert, "MockWorldID: verification failed");
    }
}

/// @title MockTarget
/// @notice Mock target contract for testing transactions
contract MockTarget {
    uint256 public value;
    uint256 public lastReceived;
    
    function setValue(uint256 _value) external payable {
        value = _value;
        lastReceived = msg.value;
    }
    
    function revertingFunction() external pure {
        revert("MockTarget: intentional revert");
    }
    
    function revertWithoutMessage() external pure {
        revert();
    }
    
    receive() external payable {
        lastReceived = msg.value;
    }
}

/// @title ReentrancyAttacker
/// @notice Attacker contract for reentrancy testing
contract ReentrancyAttacker {
    ClawProxy public target;
    uint256 public attackCount;
    
    constructor(address _target) {
        target = ClawProxy(payable(_target));
    }
    
    function attack() external {
        target.execute(address(this), 0.1 ether, "");
    }
    
    receive() external payable {
        if (attackCount < 3) {
            attackCount++;
            target.execute(address(this), 0.1 ether, "");
        }
    }
}

/// @title SelfDestructAttacker
/// @notice Contract that self-destructs to force-send ETH
contract SelfDestructAttacker {
    constructor(address payable _target) payable {
        selfdestruct(_target);
    }
}

contract ClawProxyTest is Test {
    ClawProxy public proxy;
    MockWorldID public worldId;
    MockTarget public target;
    
    address public owner = address(this);
    address public sessionKey = address(0x1234);
    address public randomUser = address(0x5678);
    
    uint256 public constant GROUP_ID = 1;
    uint256 public constant DAILY_LIMIT = 1 ether;
    uint256 public constant SESSION_DAILY_LIMIT = 0.1 ether;
    uint256 public constant SESSION_DURATION = 1 days;
    
    function setUp() public {
        // Deploy mock contracts
        worldId = new MockWorldID();
        target = new MockTarget();
        
        // Deploy ClawProxy
        proxy = new ClawProxy(
            address(worldId),
            GROUP_ID,
            "app_clawproxy",
            "verify",
            DAILY_LIMIT
        );
        
        // Fund the proxy
        vm.deal(address(proxy), 10 ether);
    }
    
    // ============ Constructor Tests ============
    
    function test_Constructor() public view {
        assertEq(address(proxy.worldId()), address(worldId));
        assertEq(proxy.groupId(), GROUP_ID);
        assertEq(proxy.globalDailyLimit(), DAILY_LIMIT);
        assertEq(proxy.isWorldIdVerified(), false);
    }
    
    function test_Constructor_RevertZeroAddress() public {
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        new ClawProxy(
            address(0),
            GROUP_ID,
            "app_clawproxy",
            "verify",
            DAILY_LIMIT
        );
    }
    
    function test_Constructor_RevertZeroLimit() public {
        vm.expectRevert(ClawProxy.ZeroValue.selector);
        new ClawProxy(
            address(worldId),
            GROUP_ID,
            "app_clawproxy",
            "verify",
            0
        );
    }
    
    // ============ World ID Verification Tests ============
    
    function test_VerifyWithWorldId() public {
        uint256[8] memory proof;
        
        proxy.verifyWithWorldId(1, 12345, proof);
        
        assertTrue(proxy.isWorldIdVerified());
        assertEq(proxy.nullifierHash(), 12345);
    }
    
    function test_VerifyWithWorldId_RevertAlreadyVerified() public {
        uint256[8] memory proof;
        
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.AlreadyVerified.selector);
        proxy.verifyWithWorldId(1, 12345, proof);
    }
    
    function test_VerifyWithWorldId_RevertNotOwner() public {
        uint256[8] memory proof;
        
        vm.prank(randomUser);
        vm.expectRevert();
        proxy.verifyWithWorldId(1, 12345, proof);
    }
    
    function test_VerifyWithWorldId_RevertInvalidProof() public {
        uint256[8] memory proof;
        worldId.setRevert(true);
        
        vm.expectRevert("MockWorldID: verification failed");
        proxy.verifyWithWorldId(1, 12345, proof);
    }
    
    // ============ Session Key Tests ============
    
    function test_CreateSessionKey() public {
        // First verify with World ID
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        // Create session key
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        assertTrue(proxy.isValidSessionKey(sessionKey));
        
        ClawProxy.SessionKey memory sk = proxy.getSessionKeyDetails(sessionKey);
        assertEq(sk.key, sessionKey);
        assertEq(sk.dailyLimit, SESSION_DAILY_LIMIT);
        assertTrue(sk.active);
        assertEq(proxy.activeSessionKeyCount(), 1);
    }
    
    function test_CreateSessionKey_RevertNotVerified() public {
        vm.expectRevert(ClawProxy.NotVerified.selector);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_CreateSessionKey_RevertZeroAddress() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.createSessionKey(address(0), SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_CreateSessionKey_RevertOwnerAsSessionKey() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.createSessionKey(owner, SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_CreateSessionKey_RevertZeroLimit() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, 0);
    }
    
    function test_CreateSessionKey_RevertLimitExceedsGlobal() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.LimitExceedsGlobal.selector);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, 2 ether); // Exceeds 1 ether global
    }
    
    function test_CreateSessionKey_RevertInvalidDurationTooShort() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidDuration.selector);
        proxy.createSessionKey(sessionKey, 30 minutes, SESSION_DAILY_LIMIT); // Less than 1 hour
    }
    
    function test_CreateSessionKey_RevertInvalidDurationTooLong() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidDuration.selector);
        proxy.createSessionKey(sessionKey, 31 days, SESSION_DAILY_LIMIT); // More than 30 days
    }
    
    function test_CreateSessionKey_RevertAlreadyExists() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        vm.expectRevert(ClawProxy.SessionKeyAlreadyExists.selector);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_CreateSessionKey_RevertMaxSessionKeys() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        // Create max session keys
        for (uint256 i = 1; i <= 100; i++) {
            proxy.createSessionKey(address(uint160(i)), SESSION_DURATION, SESSION_DAILY_LIMIT);
        }
        
        vm.expectRevert(ClawProxy.MaxSessionKeysReached.selector);
        proxy.createSessionKey(address(uint160(101)), SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_RevokeSessionKey() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        assertEq(proxy.activeSessionKeyCount(), 1);
        
        proxy.revokeSessionKey(sessionKey);
        
        assertFalse(proxy.isValidSessionKey(sessionKey));
        assertEq(proxy.activeSessionKeyCount(), 0);
    }
    
    function test_SessionKeyExpiry() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        // Warp past expiry
        vm.warp(block.timestamp + SESSION_DURATION + 1);
        
        assertFalse(proxy.isValidSessionKey(sessionKey));
    }
    
    // ============ Transaction Execution Tests ============
    
    function test_Execute_AsOwner() public {
        bytes memory data = abi.encodeWithSignature("setValue(uint256)", 42);
        
        proxy.execute(address(target), 0.01 ether, data);
        
        assertEq(target.value(), 42);
        assertEq(target.lastReceived(), 0.01 ether);
    }
    
    function test_Execute_AsSessionKey() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        bytes memory data = abi.encodeWithSignature("setValue(uint256)", 100);
        
        vm.prank(sessionKey);
        proxy.execute(address(target), 0.05 ether, data);
        
        assertEq(target.value(), 100);
        assertEq(target.lastReceived(), 0.05 ether);
    }
    
    function test_Execute_RevertZeroAddress() public {
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.execute(address(0), 0.01 ether, "");
    }
    
    function test_Execute_RevertSelfCall() public {
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.execute(address(proxy), 0.01 ether, "");
    }
    
    function test_Execute_RevertInvalidSessionKey() public {
        bytes memory data = "";
        
        vm.prank(randomUser);
        vm.expectRevert(ClawProxy.InvalidSessionKey.selector);
        proxy.execute(address(target), 0.01 ether, data);
    }
    
    function test_Execute_RevertDailyLimitExceeded() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        vm.prank(sessionKey);
        vm.expectRevert(ClawProxy.DailyLimitExceeded.selector);
        proxy.execute(address(target), 0.2 ether, ""); // Exceeds 0.1 ether limit
    }
    
    function test_Execute_RevertGlobalDailyLimitExceeded() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, 0.5 ether);
        proxy.createSessionKey(address(0x9999), SESSION_DURATION, 0.5 ether);
        
        // First session key spends 0.5 ether
        vm.prank(sessionKey);
        proxy.execute(address(target), 0.5 ether, "");
        
        // Second session key tries to spend 0.6 ether (total 1.1 > global 1.0)
        vm.prank(address(0x9999));
        vm.expectRevert(ClawProxy.DailyLimitExceeded.selector);
        proxy.execute(address(target), 0.6 ether, "");
    }
    
    function test_Execute_RevertTransactionFailed() public {
        bytes memory data = abi.encodeWithSignature("revertingFunction()");
        
        vm.expectRevert("MockTarget: intentional revert");
        proxy.execute(address(target), 0, data);
    }
    
    function test_Execute_RevertTransactionFailedNoMessage() public {
        bytes memory data = abi.encodeWithSignature("revertWithoutMessage()");
        
        vm.expectRevert();
        proxy.execute(address(target), 0, data);
    }
    
    function test_ExecuteBatch() public {
        address[] memory targets = new address[](2);
        uint256[] memory values = new uint256[](2);
        bytes[] memory datas = new bytes[](2);
        
        targets[0] = address(target);
        targets[1] = address(target);
        values[0] = 0.01 ether;
        values[1] = 0.02 ether;
        datas[0] = abi.encodeWithSignature("setValue(uint256)", 1);
        datas[1] = abi.encodeWithSignature("setValue(uint256)", 2);
        
        proxy.executeBatch(targets, values, datas);
        
        assertEq(target.value(), 2); // Last call
    }
    
    function test_ExecuteBatch_RevertZeroLength() public {
        address[] memory targets = new address[](0);
        uint256[] memory values = new uint256[](0);
        bytes[] memory datas = new bytes[](0);
        
        vm.expectRevert(ClawProxy.ZeroValue.selector);
        proxy.executeBatch(targets, values, datas);
    }
    
    function test_ExecuteBatch_RevertLengthMismatch() public {
        address[] memory targets = new address[](2);
        uint256[] memory values = new uint256[](3);
        bytes[] memory datas = new bytes[](2);
        
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.executeBatch(targets, values, datas);
    }
    
    function test_ExecuteBatch_RevertTooManyTransactions() public {
        address[] memory targets = new address[](11);
        uint256[] memory values = new uint256[](11);
        bytes[] memory datas = new bytes[](11);
        
        for (uint256 i = 0; i < 11; i++) {
            targets[i] = address(target);
            values[i] = 0;
            datas[i] = "";
        }
        
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.executeBatch(targets, values, datas);
    }
    
    function test_ExecuteBatch_AsSessionKey() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        address[] memory targets = new address[](2);
        uint256[] memory values = new uint256[](2);
        bytes[] memory datas = new bytes[](2);
        
        targets[0] = address(target);
        targets[1] = address(target);
        values[0] = 0.02 ether;
        values[1] = 0.03 ether;
        datas[0] = "";
        datas[1] = "";
        
        vm.prank(sessionKey);
        proxy.executeBatch(targets, values, datas);
        
        // Check spent is sum of both
        ClawProxy.SessionKey memory sk = proxy.getSessionKeyDetails(sessionKey);
        assertEq(sk.spentToday, 0.05 ether);
    }
    
    // ============ Daily Limit Reset Tests ============
    
    function test_DailyLimitReset() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, 7 days, SESSION_DAILY_LIMIT);
        
        // Spend some
        vm.prank(sessionKey);
        proxy.execute(address(target), 0.05 ether, "");
        
        // Check remaining
        assertEq(proxy.getRemainingAllowance(sessionKey), 0.05 ether);
        
        // Warp 1 day
        vm.warp(block.timestamp + 1 days + 1);
        
        // Should be reset
        assertEq(proxy.getRemainingAllowance(sessionKey), SESSION_DAILY_LIMIT);
    }
    
    function test_GlobalDailyLimitReset() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, 7 days, 0.5 ether);
        
        vm.prank(sessionKey);
        proxy.execute(address(target), 0.3 ether, "");
        
        assertEq(proxy.getRemainingGlobalAllowance(), 0.7 ether);
        
        vm.warp(block.timestamp + 1 days + 1);
        
        assertEq(proxy.getRemainingGlobalAllowance(), 1 ether);
    }
    
    // ============ Admin Function Tests ============
    
    function test_SetGlobalDailyLimit() public {
        proxy.setGlobalDailyLimit(2 ether);
        assertEq(proxy.globalDailyLimit(), 2 ether);
    }
    
    function test_SetGlobalDailyLimit_RevertZero() public {
        vm.expectRevert(ClawProxy.ZeroValue.selector);
        proxy.setGlobalDailyLimit(0);
    }
    
    function test_Pause_Unpause() public {
        proxy.pause();
        assertTrue(proxy.paused());
        
        proxy.unpause();
        assertFalse(proxy.paused());
    }
    
    function test_Execute_RevertWhenPaused() public {
        proxy.pause();
        
        vm.expectRevert();
        proxy.execute(address(target), 0.01 ether, "");
    }
    
    function test_CreateSessionKey_RevertWhenPaused() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        proxy.pause();
        
        vm.expectRevert();
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
    }
    
    function test_Withdraw() public {
        uint256 balanceBefore = address(this).balance;
        
        proxy.withdraw(payable(address(this)), 1 ether);
        
        assertEq(address(this).balance, balanceBefore + 1 ether);
    }
    
    function test_Withdraw_RevertZeroAddress() public {
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.withdraw(payable(address(0)), 1 ether);
    }
    
    function test_Withdraw_RevertZeroAmount() public {
        vm.expectRevert(ClawProxy.ZeroValue.selector);
        proxy.withdraw(payable(address(this)), 0);
    }
    
    function test_Withdraw_RevertInsufficientBalance() public {
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.withdraw(payable(address(this)), 100 ether);
    }
    
    function test_EmergencyWithdraw() public {
        uint256 proxyBalance = address(proxy).balance;
        uint256 ownerBalanceBefore = address(this).balance;
        
        proxy.emergencyWithdraw();
        
        assertEq(address(proxy).balance, 0);
        assertEq(address(this).balance, ownerBalanceBefore + proxyBalance);
    }
    
    function test_EmergencyWithdraw_RevertZeroBalance() public {
        proxy.emergencyWithdraw(); // First call succeeds
        
        vm.expectRevert(ClawProxy.ZeroValue.selector);
        proxy.emergencyWithdraw(); // Second call fails
    }
    
    // ============ View Function Tests ============
    
    function test_GetSessionKeys() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        proxy.createSessionKey(address(0x1), 1 days, 0.1 ether);
        proxy.createSessionKey(address(0x2), 1 days, 0.1 ether);
        
        address[] memory keys = proxy.getSessionKeys();
        assertEq(keys.length, 2);
    }
    
    function test_GetActiveSessionKeys() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        proxy.createSessionKey(address(0x1), 1 days, 0.1 ether);
        proxy.createSessionKey(address(0x2), 1 days, 0.1 ether);
        proxy.createSessionKey(address(0x3), 1 days, 0.1 ether);
        
        proxy.revokeSessionKey(address(0x2));
        
        address[] memory activeKeys = proxy.getActiveSessionKeys();
        assertEq(activeKeys.length, 2);
    }
    
    function test_GetBalance() public view {
        assertEq(proxy.getBalance(), 10 ether);
    }
    
    // ============ Receive Tests ============
    
    function test_ReceiveEther() public {
        uint256 balanceBefore = address(proxy).balance;
        
        (bool success,) = address(proxy).call{value: 1 ether}("");
        assertTrue(success);
        
        assertEq(address(proxy).balance, balanceBefore + 1 ether);
    }
    
    // ============ Security Tests ============
    
    function test_Reentrancy_Execute() public {
        // Setup: verify and create session key for attacker
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        ReentrancyAttacker attacker = new ReentrancyAttacker(address(proxy));
        proxy.createSessionKey(address(attacker), SESSION_DURATION, 1 ether);
        
        // Attack should fail due to ReentrancyGuard
        vm.prank(address(attacker));
        vm.expectRevert();
        attacker.attack();
    }
    
    function test_ForceSendEther() public {
        uint256 balanceBefore = address(proxy).balance;
        
        // Force send ETH via selfdestruct
        new SelfDestructAttacker{value: 1 ether}(payable(address(proxy)));
        
        // Balance should increase but contract should still function
        assertEq(address(proxy).balance, balanceBefore + 1 ether);
        
        // Contract should still work
        proxy.execute(address(target), 0.01 ether, "");
    }
    
    function test_NoncePreventsReplay() public {
        uint256 nonceBefore = proxy.nonce();
        
        proxy.execute(address(target), 0.01 ether, "");
        
        assertEq(proxy.nonce(), nonceBefore + 1);
    }
    
    function test_ExpiredSessionKeyCannotExecute() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, 1 hours, SESSION_DAILY_LIMIT);
        
        // Warp past expiry
        vm.warp(block.timestamp + 2 hours);
        
        vm.prank(sessionKey);
        vm.expectRevert(ClawProxy.InvalidSessionKey.selector);
        proxy.execute(address(target), 0.01 ether, "");
    }
    
    function test_RevokedSessionKeyCannotExecute() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        proxy.revokeSessionKey(sessionKey);
        
        vm.prank(sessionKey);
        vm.expectRevert(ClawProxy.InvalidSessionKey.selector);
        proxy.execute(address(target), 0.01 ether, "");
    }
    
    // ============ Fuzz Tests ============
    
    function testFuzz_CreateSessionKey(uint256 duration, uint256 limit) public {
        duration = bound(duration, 1 hours, 30 days);
        limit = bound(limit, 1 wei, 1 ether);
        
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        proxy.createSessionKey(sessionKey, duration, limit);
        
        ClawProxy.SessionKey memory sk = proxy.getSessionKeyDetails(sessionKey);
        assertEq(sk.dailyLimit, limit);
        assertEq(sk.expiresAt, block.timestamp + duration);
    }
    
    function testFuzz_Execute(uint256 value) public {
        value = bound(value, 0, 1 ether);
        
        proxy.execute(address(target), value, "");
        
        assertEq(target.lastReceived(), value);
    }
    
    function testFuzz_SessionKeySpending(uint256 amount1, uint256 amount2) public {
        amount1 = bound(amount1, 1 wei, 0.05 ether);
        amount2 = bound(amount2, 1 wei, 0.05 ether);
        
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        vm.prank(sessionKey);
        proxy.execute(address(target), amount1, "");
        
        vm.prank(sessionKey);
        proxy.execute(address(target), amount2, "");
        
        ClawProxy.SessionKey memory sk = proxy.getSessionKeyDetails(sessionKey);
        assertEq(sk.spentToday, amount1 + amount2);
    }
    
    // Allow receiving ETH
    receive() external payable {}
}

// ============ Additional Edge Case Tests ============

contract ClawProxyEdgeCaseTest is Test {
    ClawProxy public proxy;
    MockWorldID public worldId;
    MockTarget public target;
    
    function setUp() public {
        worldId = new MockWorldID();
        target = new MockTarget();
        
        proxy = new ClawProxy(
            address(worldId),
            1,
            "app_clawproxy",
            "verify",
            1 ether
        );
        
        vm.deal(address(proxy), 10 ether);
    }
    
    function test_MaxBatchTransactions() public {
        address[] memory targets = new address[](10);
        uint256[] memory values = new uint256[](10);
        bytes[] memory datas = new bytes[](10);
        
        for (uint256 i = 0; i < 10; i++) {
            targets[i] = address(target);
            values[i] = 0.01 ether;
            datas[i] = "";
        }
        
        proxy.executeBatch(targets, values, datas);
        
        assertEq(proxy.nonce(), 10);
    }
    
    function test_MultipleSessionKeysSpendingIndependently() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        address key1 = address(0x1111);
        address key2 = address(0x2222);
        
        proxy.createSessionKey(key1, 1 days, 0.3 ether);
        proxy.createSessionKey(key2, 1 days, 0.3 ether);
        
        vm.prank(key1);
        proxy.execute(address(target), 0.2 ether, "");
        
        vm.prank(key2);
        proxy.execute(address(target), 0.2 ether, "");
        
        ClawProxy.SessionKey memory sk1 = proxy.getSessionKeyDetails(key1);
        ClawProxy.SessionKey memory sk2 = proxy.getSessionKeyDetails(key2);
        
        assertEq(sk1.spentToday, 0.2 ether);
        assertEq(sk2.spentToday, 0.2 ether);
        assertEq(proxy.globalSpentToday(), 0.4 ether);
    }
    
    function test_ExternalNullifierUniqueness() public view {
        uint256 expectedNullifier = uint256(keccak256(abi.encodePacked("app_clawproxy", "verify")));
        assertEq(proxy.externalNullifier(), expectedNullifier);
    }
    
    receive() external payable {}
}
