# Seoul NFT Demo

> Sepolia 테스트넷에 SeoulNFT ERC721 컨트랙트를 배포하고, React + Ethers.js 프론트엔드에서 tokenURI 기반 민팅을 수행하는 예제입니다.

## 1. 프로젝트 구성

1. `contracts/SeoulNFT.sol` – OpenZeppelin 기반 ERC721 컨트랙트
2. `scripts/deploy.js` – Hardhat 배포 스크립트
3. `frontend/` – MetaMask 연동 React 애플리케이션

## 2. 개발 환경 준비

1. Node.js 18 이상과 npm 최신 버전을 설치합니다.
2. 저장소 루트에서 의존성을 설치합니다.

```powershell
Set-Location "D:\Develop\BV_exam"
npm install
```
> Hardhat 및 OpenZeppelin 패키지를 설치하여 컨트랙트를 컴파일할 수 있습니다.

3. 프론트엔드 의존성도 설치합니다.

```powershell
Set-Location "D:\Develop\BV_exam\frontend"
npm install
```
> React, Vite, Ethers.js를 포함한 민팅 UI 실행 준비를 완료합니다.

## 3. 환경 변수 구성

1. 루트 경로에서 `.env` 파일을 생성하고 아래 예시를 참고하여 값을 채워 넣습니다.

```
SEPOLIA_RPC_URL="https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID"
SEPOLIA_PRIVATE_KEY="YOUR_WALLET_PRIVATE_KEY"
ETHERSCAN_API_KEY="YOUR_ETHERSCAN_API_KEY"
```
> 지갑 비밀키는 절대 커밋하지 말고, 배포용 지갑은 가급적 별도로 생성하세요.

2. 프론트엔드의 `src/config.ts` 파일에서 `SEOUL_NFT_ADDRESS` 값을 실제 배포 주소로 갱신합니다.

```typescript
export const SEOUL_NFT_ADDRESS = "0x배포_완료_후_얻은_컨트랙트_주소";
```
> 주소를 지정하지 않으면 UI에서 민팅 버튼이 비활성화됩니다.

## 4. 스마트 컨트랙트 배포

1. 컨트랙트를 컴파일합니다.

```powershell
Set-Location "D:\Develop\BV_exam"
npx hardhat compile
```
> Solidity 0.8.24 환경에서 컨트랙트가 정상적으로 컴파일되어야 합니다.

2. Sepolia 네트워크에 배포합니다.

```powershell
npm run deploy:sepolia
```
> 터미널에 출력되는 컨트랙트 주소를 기록하고, Etherscan에서 배포 여부를 확인합니다.

3. Etherscan 소스 검증(선택 사항)

```powershell
npm run verify:sepolia -- <배포된_컨트랙트_주소>
```
> 5분 이상 지난 뒤 검증 명령을 실행하면 성공 확률이 높습니다.

## 5. IPFS tokenURI 생성

1. Pinata, NFT.Storage 등 IPFS 핀닝 서비스를 이용해 이미지 파일을 업로드합니다. 업로드가 완료되면 이미지 CID를 얻습니다.
2. 아래 구조로 메타데이터 JSON을 작성해 동일한 서비스에 업로드합니다.

```json
{
  "name": "Seoul Nightscape",
  "description": "서울 야경을 담은 한정판 SeoulNFT",
  "image": "ipfs://bafybeia23examplecid/image.png",
  "attributes": [
    { "trait_type": "City", "value": "Seoul" },
    { "trait_type": "Edition", "value": "Genesis" }
  ]
}
```
> 이미지 CID는 실제 업로드 결과로 교체하세요. 메타데이터 업로드 후 생성되는 CID가 tokenURI입니다.

3. 민팅 시 사용할 tokenURI 예시는 `ipfs://bafybeicidexample12345/metadata.json` 형태가 됩니다.

## 6. 프론트엔드 실행과 민팅

1. 개발 서버 실행

```powershell
Set-Location "D:\Develop\BV_exam\frontend"
npm run dev
```
> 기본적으로 `http://localhost:5173`에서 애플리케이션을 확인할 수 있습니다.

2. UI 사용 흐름
   - MetaMask에서 Sepolia 네트워크를 선택한 뒤, `MetaMask 연결` 버튼으로 지갑을 연결합니다.
   - `tokenURI` 입력란에 앞서 준비한 IPFS 메타데이터 주소를 입력합니다.
   - `민팅 실행`을 클릭하면 트랜잭션 서명 창이 나타납니다.
   - 서명 후 성공적으로 블록에 포함되면 UI가 트랜잭션 해시와 Etherscan 링크를 출력합니다.

## 7. 제출물 준비

1. Hardhat 배포 출력에서 얻은 컨트랙트 주소와 Etherscan 링크를 기록합니다.
2. IPFS 메타데이터 업로드 결과로 얻은 tokenURI 예시를 남깁니다.
3. 필요하다면 `frontend/dist` 폴더를 생성하려면 `npm run build`를 실행하여 정적 배포 산출물을 획득할 수 있습니다.

## 8. 문제 해결 가이드

1. `MetaMask가 감지되지 않았습니다` 오류
   - 데스크톱 브라우저에서 MetaMask 확장이 설치되어 있는지 확인합니다.
2. `insufficient funds` 오류
   - Sepolia 지갑 잔액을 확인하고, Faucet에서 테스트 ETH를 충전합니다.
3. `tokenURI 입력값을 확인해주세요` 메시지
   - `ipfs://` 또는 `https://` 로 시작하는지 다시 확인하고 오타를 수정합니다.

> 배포 전 테스트넷 지갑과 RPC 키에 충분한 권한이 있는지, 민팅에 필요한 tokenURI가 올바른 JSON 메타데이터를 가리키는지 사전에 점검하세요.

