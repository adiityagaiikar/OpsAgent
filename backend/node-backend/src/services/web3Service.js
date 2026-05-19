const { ethers } = require('ethers');
const contractABI = require('../../../web3/artifacts/contracts/VendorEscrow.sol/VendorEscrow.json').abi;

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contract = new ethers.Contract(process.env.CONTRACT_ADDR, contractABI, signer);

exports.releaseDispatchPayment = async (orderId, trackingId) => {
    const tx = await contract.markDispatched(orderId, trackingId);
    return await tx.wait();
};

exports.releaseEscrow = async (orderId) => {
    const tx = await contract.confirmDelivery(orderId);
    return await tx.wait();
};

exports.createSystemOrder = async (orderId, supplierAddress, amountETH, details) => {
    // System Wallet pays on behalf of the user (Fiat Bridge)
    const tx = await contract.createOrder(
        orderId,
        supplierAddress,
        details,
        { value: ethers.parseEther(amountETH.toString()) }
    );
    return await tx.wait();
};