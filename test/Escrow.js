const { expect } = require('chai');
const { ethers } = require('hardhat');

const tokens = (n) => {
    return ethers.utils.parseUnits(n.toString(), 'ether')
}

describe('Escrow', async () => {
    let realEstate, escrow;
    let seller, inspector, lender, buyer;
    const nftId = nftId;

    beforeEach(async () => {
        [seller, inspector, lender, buyer] = await ethers.getSigners();
        const ipfsUrl = "https://ipfs.io/ipfs/QmTudSYeM7mz3PkYEWXWqPjomRPHogcMFSq7XAvsvsgAPS"
        const RealEstate = await ethers.getContractFactory('RealEstate');
        realEstate = await RealEstate.deploy();

        // mint transaction
        const tx1 = await realEstate.connect(seller).mint(ipfsUrl);
        await tx1.wait();

        const EscrowCompiled = await ethers.getContractFactory('Escrow');

        escrow = await EscrowCompiled.deploy(
            realEstate.address,
            lender.address,
            inspector.address,
            seller.address
        );

        // seller approve the escrow contract that escrow now has the ownership to sell their nft token to buyer
        const tx2 = await realEstate.connect(seller).approve(escrow.address, nftId);    // here escrow.address is escrow address and 1 is NFT token id
        await tx2.wait();

        const tx3 = await escrow.connect(seller).list(nftId, tokens(5), tokens(10), buyer.address);
        await tx3.wait();

    })

    describe('Deployment', () => {
        it('Returns the NFT address', async () => {
            const nftAddress = await escrow.nftAddress();
            expect(nftAddress).to.be.equal(realEstate.address);
        })

        it('Returns the seller address', async () => {
            const sellerAddress = await escrow.seller();
            expect(sellerAddress).to.be.equal(seller.address);
        })

        it('Returns the lender address', async () => {
            const lenderAddress = await escrow.lender();
            expect(lenderAddress).to.be.equal(lender.address);
        })

        it('Returns the inspector address', async () => {
            const inspectorAddress = await escrow.inspector();
            expect(inspectorAddress).to.be.equal(inspector.address);
        })
    })

    describe('Property Listing', () => {
        it('Property Listed', async () => {
            const isListed = await escrow.isListed(nftId);
            expect(isListed).to.be.equal(true);
        })

        it('Updates ownership', async () => {
            // this test case check that the escrow address (escrow contract) is the new owner of NFT token id 1
            expect(await realEstate.ownerOf(nftId)).to.be.equal(escrow.address)
        })

        it('Returns purchase price', async () => {
            const purchasePrice = await escrow.purchasePrice(nftId);
            expect(purchasePrice).to.be.equal(tokens(10));
        })

        it('Returns escrow amount', async () => {
            const escrowAmount = await escrow.escrowAmount(nftId);
            expect(escrowAmount).to.be.equal(tokens(5));
        })

        it('Returns buyer', async () => {
            const newAddress = await escrow.buyer(nftId);
            expect(newAddress).to.be.equal(buyer.address);
        })
    })

    describe("Earnest Deposit", () => {
        beforeEach(async () => {
            const tx = await escrow.connect(buyer).depositEarnest(nftId, { value: tokens(5) });
            await tx.wait();
        })

        it("updates contract balance", async () => {
            const result = await escrow.getBalance();
            expect(result).to.be.equal(tokens(5))
        })
    })
})
