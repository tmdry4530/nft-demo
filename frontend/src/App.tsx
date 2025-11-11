import type { FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import detectEthereumProvider from "@metamask/detect-provider";
import { BrowserProvider, Contract } from "ethers";
import type { Eip1193Provider, Log } from "ethers";
import abi from "./abi/SeoulNFT.json";
import {
  SEPOLIA_CHAIN_ID,
  SEPOLIA_ETHERSCAN_TX_BASE,
  SEOUL_NFT_ADDRESS,
} from "./config";
import "./App.css";

type MintStatus = "idle" | "minting" | "success" | "error";

type EthereumProvider = Eip1193Provider & {
  request: (args: { method: string; params?: unknown[] }) => Promise<any>;
};

const hexChainId = `0x${SEPOLIA_CHAIN_ID.toString(16)}`;

function parseErrorMessage(error: unknown): string {
  if (typeof error === "string") {
    return error;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as any).message === "string"
  ) {
    return (error as any).message;
  }

  return "알 수 없는 오류가 발생했습니다.";
}

async function ensureSepolia(provider: EthereumProvider) {
  const chainId: string = await provider.request({ method: "eth_chainId" });
  if (chainId === hexChainId) {
    return;
  }

  try {
    // MetaMask 네트워크를 Sepolia로 전환합니다.
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: hexChainId }],
    });
  } catch (switchError) {
    // 네트워크가 추가되지 않은 경우 직접 추가를 요청합니다.
    if (
      typeof switchError === "object" &&
      switchError !== null &&
      "code" in switchError &&
      (switchError as any).code === 4902
    ) {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: hexChainId,
            chainName: "Sepolia",
            rpcUrls: ["https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID"],
            nativeCurrency: {
              name: "Sepolia Ether",
              symbol: "SEP",
              decimals: 18,
            },
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

function App() {
  const [account, setAccount] = useState<string>("");
  const [tokenUri, setTokenUri] = useState<string>("");
  const [status, setStatus] = useState<MintStatus>("idle");
  const [txHash, setTxHash] = useState<string>("");
  const [mintedTokenId, setMintedTokenId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const isTokenUriValid = useMemo(() => {
    if (!tokenUri.trim()) {
      return false;
    }

    return tokenUri.startsWith("ipfs://") || tokenUri.startsWith("https://");
  }, [tokenUri]);

  const isContractConfigured = useMemo(() => {
    return SEOUL_NFT_ADDRESS && !/^0x0+$/.test(SEOUL_NFT_ADDRESS.replace(/^0x/, ""));
  }, []);

  const connectWallet = useCallback(async () => {
    try {
      const detected = (await detectEthereumProvider()) as EthereumProvider | null;
      if (!detected) {
        throw new Error("MetaMask가 감지되지 않았습니다. 설치 후 다시 시도해주세요.");
      }

      await ensureSepolia(detected);
      const accounts = (await detected.request({
        method: "eth_requestAccounts",
      })) as string[];

      if (accounts.length === 0) {
        throw new Error("연결 가능한 계정을 찾을 수 없습니다.");
      }

      setAccount(accounts[0]);
    } catch (error) {
      setErrorMessage(parseErrorMessage(error));
    }
  }, []);

  const mint = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!isTokenUriValid) {
        setErrorMessage("tokenURI 입력값을 확인해주세요. ipfs:// 또는 https:// 로 시작해야 합니다.");
        return;
      }

      const detected = (await detectEthereumProvider()) as EthereumProvider | null;

      if (!detected) {
        setErrorMessage("MetaMask가 감지되지 않았습니다.");
        return;
      }

      try {
        setStatus("minting");
        setErrorMessage("");
        setTxHash("");
        setMintedTokenId("");

        await ensureSepolia(detected);

        const provider = new BrowserProvider(detected);
        const signer = await provider.getSigner();

        // SeoulNFT 컨트랙트를 호출하는 인스턴스를 생성합니다.
        const contract = new Contract(SEOUL_NFT_ADDRESS, abi, signer);

        const tx = await contract.mintNFT(tokenUri.trim());
        setTxHash(tx.hash);

        const receipt = await tx.wait();

        if (receipt) {
          let mintedId: string | null = null;

          for (const log of receipt.logs as Log[]) {
            if (log.address.toLowerCase() !== SEOUL_NFT_ADDRESS.toLowerCase()) {
              continue;
            }

            try {
              const parsed = contract.interface.parseLog(log);
              if (parsed && parsed.name === "Transfer" && parsed.args?.tokenId != null) {
                mintedId = parsed.args.tokenId.toString();
                break;
              }
            } catch {
              // 다른 이벤트이거나 파싱 실패 시 무시합니다.
            }
          }

          if (mintedId) {
            setMintedTokenId(mintedId);
          }
        }

        setStatus("success");
      } catch (error) {
        setStatus("error");
        setErrorMessage(parseErrorMessage(error));
      }
    },
    [isTokenUriValid, tokenUri]
  );

  return (
    <div className="container">
      <header className="header">
        <h1>Seoul NFT 민팅 데모</h1>
        <p className="subtitle">
          Sepolia 테스트넷에 배포된 SeoulNFT 컨트랙트에 tokenURI를 전달하여 민팅합니다.
        </p>
      </header>

      <section className="card">
        <div className="wallet-row">
          <span className="wallet-label">
            {account ? `연결된 계정: ${account}` : "MetaMask 지갑을 연결해주세요."}
          </span>
          <button className="button" onClick={connectWallet} type="button">
            {account ? "다른 계정 연결" : "MetaMask 연결"}
          </button>
        </div>

        <form className="form" onSubmit={mint}>
          <label className="field">
            <span className="field-label">tokenURI</span>
            <input
              className="input"
              placeholder="ipfs://..."
              value={tokenUri}
              onChange={(event) => setTokenUri(event.target.value)}
              required
            />
          </label>

          <button
            className="primary-button"
            type="submit"
            disabled={!account || status === "minting" || !isContractConfigured}
          >
            {status === "minting" ? "민팅 중..." : "민팅 실행"}
          </button>
        </form>

        {!isContractConfigured && (
          <div className="alert error">
            <span>
              컨트랙트 주소가 구성되지 않았습니다. <code>src/config.ts</code> 파일의 주소를 배포된 SeoulNFT 주소로
              업데이트해주세요.
            </span>
          </div>
        )}

        {status === "success" && txHash && (
          <div className="alert success">
            <span>민팅 성공! 트랜잭션 확인:</span>
            <a href={`${SEPOLIA_ETHERSCAN_TX_BASE}${txHash}`} target="_blank" rel="noreferrer">
              {txHash}
            </a>
            {mintedTokenId && <span>발행된 토큰 ID: {mintedTokenId}</span>}
          </div>
        )}

        {status === "error" && errorMessage && (
          <div className="alert error">
            <span>민팅 실패: {errorMessage}</span>
          </div>
        )}

        {status === "minting" && (
          <div className="alert info">
            <span>민팅 트랜잭션을 처리 중입니다. MetaMask 확인 후 블록 확정을 기다려주세요.</span>
          </div>
        )}
      </section>

      <section className="guide">
        <h2>사용 방법</h2>
        <ol>
          <li>MetaMask 지갑을 Sepolia 네트워크로 전환합니다.</li>
          <li>IPFS에 업로드한 JSON 메타데이터의 tokenURI를 입력합니다.</li>
          <li>민팅 실행 버튼을 눌러 트랜잭션을 확인합니다.</li>
        </ol>
      </section>
    </div>
  );
}

export default App;

