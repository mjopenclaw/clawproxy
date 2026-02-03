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
    
    receive() external payable {
        lastReceived = msg.value;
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
    
    function test_CreateSessionKey_RevertZeroLimit() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, 0);
    }
    
    function test_RevokeSessionKey() public {
        uint256[8] memory proof;
        proxy.verifyWithWorldId(1, 12345, proof);
        proxy.createSessionKey(sessionKey, SESSION_DURATION, SESSION_DAILY_LIMIT);
        
        proxy.revokeSessionKey(sessionKey);
        
        assertFalse(proxy.isValidSessionKey(sessionKey));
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
    
    function test_Execute_RevertTransactionFailed() public {
        bytes memory data = abi.encodeWithSignature("revertingFunction()");
        
        vm.expectRevert(ClawProxy.TransactionFailed.selector);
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
    
    // ============ Admin Function Tests ============
    
    function test_SetGlobalDailyLimit() public {
        proxy.setGlobalDailyLimit(2 ether);
        assertEq(proxy.globalDailyLimit(), 2 ether);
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
    
    function test_Withdraw() public {
        uint256 balanceBefore = address(this).balance;
        
        proxy.withdraw(payable(address(this)), 1 ether);
        
        assertEq(address(this).balance, balanceBefore + 1 ether);
    }
    
    function test_Withdraw_RevertZeroAddress() public {
        vm.expectRevert(ClawProxy.InvalidAddress.selector);
        proxy.withdraw(payable(address(0)), 1 ether);
    }
    
    function test_Withdraw_RevertInsufficientBalance() public {
        vm.expectRevert(ClawProxy.InvalidAmount.selector);
        proxy.withdraw(payable(address(this)), 100 ether);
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
    
    // ============ Receive Tests ============
    
    function test_ReceiveEther() public {
        uint256 balanceBefore = address(proxy).balance;
        
        (bool success,) = address(proxy).call{value: 1 ether}("");
        assertTrue(success);
        
        assertEq(address(proxy).balance, balanceBefore + 1 ether);
    }
    
    // Allow receiving ETH
    receive() external payable {}
}
