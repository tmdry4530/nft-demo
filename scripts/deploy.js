const { ethers } = require("hardhat");

async function main() {
  // 컨트랙트 팩토리를 로드하여 배포 준비를 합니다.
  const SeoulNFT = await ethers.getContractFactory("SeoulNFT");

  console.log("컨트랙트 배포 중...");
  const seoulNft = await SeoulNFT.deploy();
  await seoulNft.waitForDeployment();

  const contractAddress = await seoulNft.getAddress();
  console.log(`배포 완료 - 컨트랙트 주소: ${contractAddress}`);
}

main().catch((error) => {
  console.error("배포 실패:", error);
  process.exitCode = 1;
});

