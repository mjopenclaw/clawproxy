// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title IWorldID Interface
/// @notice Interface for World ID verification
/// @dev Based on Worldcoin's verification contract interface
interface IWorldID {
    /// @notice Verifies a World ID proof
    /// @param root The merkle root of the identity set
    /// @param groupId The group ID (e.g., 1 for Orb-verified)
    /// @param signalHash Hash of the signal being signed
    /// @param nullifierHash The nullifier hash for this verification
    /// @param externalNullifierHash External nullifier hash (action identifier)
    /// @param proof The ZK proof
    function verifyProof(
        uint256 root,
        uint256 groupId,
        uint256 signalHash,
        uint256 nullifierHash,
        uint256 externalNullifierHash,
        uint256[8] calldata proof
    ) external view;
}
