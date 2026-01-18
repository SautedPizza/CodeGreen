const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying AgriEscrow Smart Contract...");

  // Get the contract factory
  const AgriEscrow = await hre.ethers.getContractFactory("AgriEscrow");
  
  // Deploy the contract
  const agriEscrow = await AgriEscrow.deploy();
  
  await agriEscrow.waitForDeployment();
  
  const address = await agriEscrow.getAddress();
  
  console.log("✅ AgriEscrow deployed to:", address);
  console.log("📝 Save this address in your backend .env file as CONTRACT_ADDRESS");
  console.log("");
  console.log("Next steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update backend/.env file with: CONTRACT_ADDRESS=" + address);
  console.log("3. Copy artifacts/contracts/AgriEscrow.sol/AgriEscrow.json to backend/contracts/");
  console.log("4. Start your backend server");
  
  // Verify deployment
  const totalBatches = await agriEscrow.getTotalBatches();
  console.log("");
  console.log("Verification:");
  console.log("- Total batches:", totalBatches.toString());
  console.log("- Admin:", await agriEscrow.admin());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
