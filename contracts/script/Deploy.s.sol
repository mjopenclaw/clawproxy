// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {ClawProxy} from "../src/ClawProxy.sol";

/// @title DeployClawProxy
/// @notice Deployment script for ClawProxy contract
contract DeployClawProxy is Script {
    // World ID addresses per network
    // Mainnet: 0x163b09b4fE21177c455D850BD815B6D583732432
    // Optimism: 0x57f928158C3EE7CDad1e4D8642503c4D0201f611
    // Base: 0x42FF98C4E85212a5D31358ACbFe76a621b50fC02
    // World Chain: 0x719683F13Eeea7D84fCBa5d7d17Bf82e03E3d260
    
    // Default values (can be overridden with env vars)
    address public constant DEFAULT_WORLD_ID = 0x42FF98C4E85212a5D31358ACbFe76a621b50fC02; // Base
    uint256 public constant DEFAULT_GROUP_ID = 1; // Orb verified
    string public constant DEFAULT_APP_ID = "app_clawproxy";
    string public constant DEFAULT_ACTION_ID = "verify";
    uint256 public constant DEFAULT_DAILY_LIMIT = 1 ether;

    function run() external returns (ClawProxy) {
        // Get configuration from environment or use defaults
        address worldIdAddress = vm.envOr("WORLD_ID_ADDRESS", DEFAULT_WORLD_ID);
        uint256 groupId = vm.envOr("GROUP_ID", DEFAULT_GROUP_ID);
        string memory appId = vm.envOr("APP_ID", DEFAULT_APP_ID);
        string memory actionId = vm.envOr("ACTION_ID", DEFAULT_ACTION_ID);
        uint256 dailyLimit = vm.envOr("DAILY_LIMIT", DEFAULT_DAILY_LIMIT);

        console.log("Deploying ClawProxy with:");
        console.log("  World ID:", worldIdAddress);
        console.log("  Group ID:", groupId);
        console.log("  App ID:", appId);
        console.log("  Action ID:", actionId);
        console.log("  Daily Limit:", dailyLimit);

        vm.startBroadcast();

        ClawProxy proxy = new ClawProxy(
            worldIdAddress,
            groupId,
            appId,
            actionId,
            dailyLimit
        );

        vm.stopBroadcast();

        console.log("ClawProxy deployed at:", address(proxy));
        console.log("Owner:", proxy.owner());

        return proxy;
    }
}

/// @title DeployClawProxyTestnet
/// @notice Deployment script for testnet with mock World ID
contract DeployClawProxyTestnet is Script {
    function run() external returns (ClawProxy) {
        console.log("Deploying ClawProxy for testnet...");
        console.log("Note: Deploy MockWorldID first for testing");

        // For testnet, you'd deploy a MockWorldID first
        // This script assumes WORLD_ID_ADDRESS env var is set to mock address
        address worldIdAddress = vm.envAddress("WORLD_ID_ADDRESS");
        
        vm.startBroadcast();

        ClawProxy proxy = new ClawProxy(
            worldIdAddress,
            1, // Group ID
            "app_clawproxy_test",
            "verify",
            0.1 ether // Lower limit for testing
        );

        vm.stopBroadcast();

        console.log("ClawProxy (testnet) deployed at:", address(proxy));

        return proxy;
    }
}
