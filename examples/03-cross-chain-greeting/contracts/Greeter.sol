// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/**
 * @title Greeter
 * @notice Receives cross-chain messages via L2ToL2CrossDomainMessenger.
 * @dev Deploy on the destination chain (e.g. Zora Sepolia).
 *      Call setGreeting via op-interop-sdk from the source chain.
 */
contract Greeter {
    address constant MESSENGER = 0x4200000000000000000000000000000000000023;

    string public greeting;
    address public lastSender;
    uint256 public lastSourceChainId;

    event GreetingUpdated(
        string  newGreeting,
        address sender,
        uint256 sourceChainId
    );

    /**
     * @notice Update the greeting. Must be called by the L2ToL2CrossDomainMessenger.
     * @param newGreeting The greeting string sent from the source chain.
     */
    function setGreeting(string calldata newGreeting) external {
        require(msg.sender == MESSENGER, "Greeter: only messenger");

        greeting        = newGreeting;
        lastSender      = msg.sender;
        lastSourceChainId = block.chainid;

        emit GreetingUpdated(newGreeting, msg.sender, block.chainid);
    }

    /** @notice Read the current greeting. */
    function getGreeting() external view returns (string memory) {
        return greeting;
    }
}
