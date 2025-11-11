// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * 서울 NFT 컬렉션을 관리하는 ERC721 컨트랙트입니다.
 * 사용자가 tokenURI를 입력하면 민팅되도록 설계되었습니다.
 */
contract SeoulNFT is ERC721URIStorage, Ownable {
    /// @dev 다음에 민팅될 토큰 ID를 저장합니다.
    uint256 private _nextTokenId = 1;

    /**
     * @notice 컨트랙트 배포 시 토큰 이름과 심볼을 고정합니다.
     */
    constructor() ERC721("Seoul NFT", "SEOUL") Ownable(msg.sender) {}

    /**
     * @notice tokenURI를 입력한 호출자에게 새로운 NFT를 민팅합니다.
     * @param tokenUri IPFS 등 분산 스토리지의 메타데이터 URI입니다.
     * @return mintedTokenId 새롭게 발급된 토큰 ID입니다.
     */
    function mintNFT(string memory tokenUri) external returns (uint256 mintedTokenId) {
        mintedTokenId = _nextTokenId;
        _nextTokenId += 1;

        // 호출자 지갑에게 안전하게 NFT를 발행합니다.
        _safeMint(msg.sender, mintedTokenId);
        // 메타데이터 tokenURI를 저장합니다.
        _setTokenURI(mintedTokenId, tokenUri);
    }
}

