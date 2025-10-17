//SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.0;

interface IERC721 {
    function transferFrom(address _from, address _to, uint256 _id) external;
}

contract Escrow {
    address public nftAddress;
    address public lender;
    address payable public seller;
    address public inspector;

    mapping(uint => bool) public isListed;
    mapping(uint => uint) public escrowAmount;
    mapping(uint => uint) public purchasePrice;
    mapping(uint256 => address) public buyer;



    constructor(
        address _nftAddress,
        address _lender,
        address _inspector,
        address payable _seller
    ) {
        nftAddress = _nftAddress;
        lender = _lender;
        inspector = _inspector;
        seller = _seller;
    }

    modifier onlySeller() {
        require(msg.sender == seller,"Only sender is allowed");
         _;
    }

    modifier onlyBuyer(uint _nftId) {
        require(msg.sender == buyer[_nftId], "Only buyer is allowed");
        _;
    }


    function list(
        uint _nftID,
        uint _escrowAmount,
        uint _purchasePrice,
        address _buyer
    ) public onlySeller {
        // ensure contract is approved to transfer NFT 
        IERC721(nftAddress).transferFrom(seller, address(this), _nftID);

        // store data
        isListed[_nftID] = true;
        escrowAmount[_nftID] = _escrowAmount;
        purchasePrice[_nftID] = _purchasePrice;
        buyer[_nftID] = _buyer;
    }

    // this function takes the ether from buyer as a advance money to purchase property or NFT token
    function depositEarnest(uint _nftId) public payable onlyBuyer(_nftId) {
        require(msg.value >= escrowAmount[_nftId]);
    }

    function getBalance() public view returns(uint) {
        return address(this).balance;
    }
}
