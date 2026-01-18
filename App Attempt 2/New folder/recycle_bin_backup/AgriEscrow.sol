// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title AgriEscrow
 * @dev Smart contract for Tamil Nadu agricultural supply chain with MSP enforcement
 */
contract AgriEscrow {
    
    // Structures
    struct Batch {
        string batchId;
        address farmer;
        string cropType;
        uint256 quantity; // in kg
        uint256 pricePerUnit; // in wei
        uint256 mspRate; // Minimum Support Price in wei
        string district;
        uint256 timestamp;
        BatchStatus status;
        address buyer;
        string qrCodeHash;
    }
    
    struct Transaction {
        string batchId;
        address from;
        address to;
        uint256 amount;
        uint256 timestamp;
        TransactionType txType;
    }
    
    enum BatchStatus {
        Registered,
        InTransit,
        QualityChecked,
        PriceNegotiated,
        PaymentEscrowed,
        Delivered,
        Completed,
        Cancelled
    }
    
    enum TransactionType {
        Registration,
        Transit,
        QualityCheck,
        Payment,
        Delivery
    }
    
    // State variables
    mapping(string => Batch) public batches;
    mapping(string => Transaction[]) public batchTransactions;
    mapping(address => string[]) public farmerBatches;
    string[] public allBatchIds;
    
    address public admin;
    uint256 public totalBatches;
    
    // Events
    event BatchRegistered(
        string indexed batchId,
        address indexed farmer,
        string cropType,
        uint256 quantity,
        uint256 pricePerUnit
    );
    
    event BatchStatusUpdated(
        string indexed batchId,
        BatchStatus newStatus,
        uint256 timestamp
    );
    
    event PaymentEscrowed(
        string indexed batchId,
        address indexed buyer,
        uint256 amount
    );
    
    event PaymentReleased(
        string indexed batchId,
        address indexed farmer,
        uint256 amount
    );
    
    event MSPViolation(
        string indexed batchId,
        uint256 offeredPrice,
        uint256 mspRate
    );
    
    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }
    
    modifier onlyFarmer(string memory batchId) {
        require(
            batches[batchId].farmer == msg.sender,
            "Only batch farmer can call this function"
        );
        _;
    }
    
    modifier batchExists(string memory batchId) {
        require(
            bytes(batches[batchId].batchId).length > 0,
            "Batch does not exist"
        );
        _;
    }
    
    constructor() {
        admin = msg.sender;
        totalBatches = 0;
    }
    
    /**
     * @dev Register a new batch of produce
     */
    function registerBatch(
        string memory _batchId,
        string memory _cropType,
        uint256 _quantity,
        uint256 _pricePerUnit,
        uint256 _mspRate,
        string memory _district,
        string memory _qrCodeHash
    ) public {
        require(
            bytes(batches[_batchId].batchId).length == 0,
            "Batch ID already exists"
        );
        require(_quantity > 0, "Quantity must be greater than 0");
        require(_pricePerUnit >= _mspRate, "Price cannot be below MSP");
        
        Batch memory newBatch = Batch({
            batchId: _batchId,
            farmer: msg.sender,
            cropType: _cropType,
            quantity: _quantity,
            pricePerUnit: _pricePerUnit,
            mspRate: _mspRate,
            district: _district,
            timestamp: block.timestamp,
            status: BatchStatus.Registered,
            buyer: address(0),
            qrCodeHash: _qrCodeHash
        });
        
        batches[_batchId] = newBatch;
        farmerBatches[msg.sender].push(_batchId);
        allBatchIds.push(_batchId);
        totalBatches++;
        
        // Record transaction
        _addTransaction(
            _batchId,
            address(0),
            msg.sender,
            0,
            TransactionType.Registration
        );
        
        emit BatchRegistered(
            _batchId,
            msg.sender,
            _cropType,
            _quantity,
            _pricePerUnit
        );
    }
    
    /**
     * @dev Update batch status
     */
    function updateBatchStatus(
        string memory _batchId,
        BatchStatus _newStatus
    ) public batchExists(_batchId) onlyFarmer(_batchId) {
        batches[_batchId].status = _newStatus;
        
        emit BatchStatusUpdated(_batchId, _newStatus, block.timestamp);
    }
    
    /**
     * @dev Buyer escrows payment for a batch
     */
    function escrowPayment(string memory _batchId)
        public
        payable
        batchExists(_batchId)
    {
        Batch storage batch = batches[_batchId];
        require(
            batch.status == BatchStatus.PriceNegotiated ||
            batch.status == BatchStatus.QualityChecked,
            "Batch not ready for payment"
        );
        
        uint256 totalAmount = batch.quantity * batch.pricePerUnit;
        require(msg.value >= totalAmount, "Insufficient payment");
        
        // Validate MSP
        uint256 mspAmount = batch.quantity * batch.mspRate;
        if (msg.value < mspAmount) {
            emit MSPViolation(_batchId, msg.value, mspAmount);
            revert("Payment below MSP not allowed");
        }
        
        batch.buyer = msg.sender;
        batch.status = BatchStatus.PaymentEscrowed;
        
        _addTransaction(
            _batchId,
            msg.sender,
            batch.farmer,
            msg.value,
            TransactionType.Payment
        );
        
        emit PaymentEscrowed(_batchId, msg.sender, msg.value);
    }
    
    /**
     * @dev Release payment to farmer upon delivery confirmation
     */
    function releasePayment(string memory _batchId)
        public
        batchExists(_batchId)
    {
        Batch storage batch = batches[_batchId];
        require(
            msg.sender == batch.buyer || msg.sender == admin,
            "Only buyer or admin can release payment"
        );
        require(
            batch.status == BatchStatus.Delivered,
            "Batch not delivered yet"
        );
        
        uint256 amount = batch.quantity * batch.pricePerUnit;
        batch.status = BatchStatus.Completed;
        
        // Transfer payment to farmer
        payable(batch.farmer).transfer(amount);
        
        _addTransaction(
            _batchId,
            address(this),
            batch.farmer,
            amount,
            TransactionType.Delivery
        );
        
        emit PaymentReleased(_batchId, batch.farmer, amount);
    }
    
    /**
     * @dev Get batch details
     */
    function getBatch(string memory _batchId)
        public
        view
        batchExists(_batchId)
        returns (
            address farmer,
            string memory cropType,
            uint256 quantity,
            uint256 pricePerUnit,
            string memory district,
            BatchStatus status,
            address buyer
        )
    {
        Batch memory batch = batches[_batchId];
        return (
            batch.farmer,
            batch.cropType,
            batch.quantity,
            batch.pricePerUnit,
            batch.district,
            batch.status,
            batch.buyer
        );
    }
    
    /**
     * @dev Get batch transaction history
     */
    function getBatchTransactions(string memory _batchId)
        public
        view
        batchExists(_batchId)
        returns (Transaction[] memory)
    {
        return batchTransactions[_batchId];
    }
    
    /**
     * @dev Get all batches for a farmer
     */
    function getFarmerBatches(address _farmer)
        public
        view
        returns (string[] memory)
    {
        return farmerBatches[_farmer];
    }
    
    /**
     * @dev Internal function to add transaction record
     */
    function _addTransaction(
        string memory _batchId,
        address _from,
        address _to,
        uint256 _amount,
        TransactionType _txType
    ) internal {
        Transaction memory newTx = Transaction({
            batchId: _batchId,
            from: _from,
            to: _to,
            amount: _amount,
            timestamp: block.timestamp,
            txType: _txType
        });
        
        batchTransactions[_batchId].push(newTx);
    }
    
    /**
     * @dev Get total number of batches
     */
    function getTotalBatches() public view returns (uint256) {
        return totalBatches;
    }
    
    /**
     * @dev Emergency withdrawal (only admin)
     */
    function emergencyWithdraw() public onlyAdmin {
        payable(admin).transfer(address(this).balance);
    }
}
