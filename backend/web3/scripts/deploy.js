const hre = require("hardhat");

async function main() {
  // 1. Get the Contract Factory (the blueprint)
  const VendorEscrow = await hre.ethers.getContractFactory("VendorEscrow");

  // 2. Deploy the Contract
  console.log("Deploying VendorEscrow...");
  const escrow = await VendorEscrow.deploy();

  // 3. Wait for it to finish
  await escrow.waitForDeployment();

  // 4. Print the address (SAVE THIS ADDRESS!)
  console.log("VendorEscrow deployed to:", await escrow.getAddress());
}

// Handle errors
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});