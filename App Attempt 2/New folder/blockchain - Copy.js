const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const QRCode = require('qrcode');
const crypto = require('crypto');

// Load contract ABI (simplified for this example)
let contractABI = [];
try {
  contractABI = require('./contracts/AgriEscrow.json').abi || [];
} catch (err) {
  try {
    contractABI = require('./AgriEscrow.json').abi || [];
  } catch (err2) {
    contractABI = [];
  }
}
const contractAddress = process.env.CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// Initialize provider and contract
let provider, contract;

try {
  provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC || 'http://127.0.0.1:8545');
  contract = new ethers.Contract(contractAddress, contractABI, provider);
} catch (error) {
  console.error('Blockchain initialization error:', error.message);
}

/**
 * @route   POST /api/blockchain/register-batch
 * @desc    Register a new batch on blockchain
 * @access  Public
 */
router.post('/register-batch', async (req, res) => {
  try {
    const {
      cropType,
      quantity,
      pricePerUnit,
      mspRate,
      district,
      farmerAddress,
      privateKey
    } = req.body;

    // Validate input
    if (!cropType || !quantity || !pricePerUnit || !district || !farmerAddress) {
      return res.status(400).json({
        error: 'Missing required fields'
      });
    }

    // Generate unique batch ID
    const batchId = `TN-${district.substring(0, 3).toUpperCase()}-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Generate QR code
    const qrData = JSON.stringify({
      batchId,
      cropType,
      quantity,
      district,
      timestamp: new Date().toISOString()
    });
    
    const qrCodeDataURL = await QRCode.toDataURL(qrData);
    const qrCodeHash = crypto.createHash('sha256').update(qrData).digest('hex');

    // If blockchain is available, register on chain
    let txHash = null;
    if (contract && privateKey) {
      try {
        const wallet = new ethers.Wallet(privateKey, provider);
        const contractWithSigner = contract.connect(wallet);

        const tx = await contractWithSigner.registerBatch(
          batchId,
          cropType,
          ethers.parseUnits(quantity.toString(), 0),
          ethers.parseEther(pricePerUnit.toString()),
          ethers.parseEther(mspRate.toString()),
          district,
          qrCodeHash
        );

        await tx.wait();
        txHash = tx.hash;
      } catch (blockchainError) {
        console.error('Blockchain registration error:', blockchainError.message);
        // Continue without blockchain if it fails
      }
    }

    // Store batch info (in production, save to database)
    const batchData = {
      batchId,
      cropType,
      quantity,
      pricePerUnit,
      mspRate,
      district,
      farmerAddress,
      qrCode: qrCodeDataURL,
      qrCodeHash,
      txHash,
      timestamp: new Date().toISOString(),
      status: 'Registered'
    };

    res.status(201).json({
      success: true,
      message: 'Batch registered successfully',
      data: batchData
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Failed to register batch',
      message: error.message
    });
  }
});

/**
 * @route   GET /api/blockchain/batch/:batchId
 * @desc    Get batch details
 * @access  Public
 */
router.get('/batch/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;

    // In production, fetch from database
    // For now, try to fetch from blockchain if available
    if (contract) {
      try {
        const batch = await contract.getBatch(batchId);
        
        return res.json({
          success: true,
          data: {
            batchId,
            farmer: batch.farmer,
            cropType: batch.cropType,
            quantity: batch.quantity.toString(),
            pricePerUnit: ethers.formatEther(batch.pricePerUnit),
            district: batch.district,
            status: batch.status,
            buyer: batch.buyer
          }
        });
      } catch (blockchainError) {
        console.error('Blockchain fetch error:', blockchainError.message);
      }
    }

    // Fallback response
    res.status(404).json({
      error: 'Batch not found'
    });

  } catch (error) {
    console.error('Fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch batch',
      message: error.message
    });
  }
});

/**
 * @route   POST /api/blockchain/escrow-payment
 * @desc    Escrow payment for a batch
 * @access  Public
 */
router.post('/escrow-payment', async (req, res) => {
  try {
    const { batchId, amount, buyerAddress, privateKey } = req.body;

    if (!batchId || !amount || !buyerAddress || !privateKey) {
      return res.status(400).json({
        error: 'Missing required fields'
      });
    }

    if (!contract) {
      return res.status(503).json({
        error: 'Blockchain service unavailable'
      });
    }

    const wallet = new ethers.Wallet(privateKey, provider);
    const contractWithSigner = contract.connect(wallet);

    const tx = await contractWithSigner.escrowPayment(batchId, {
      value: ethers.parseEther(amount.toString())
    });

    await tx.wait();

    res.json({
      success: true,
      message: 'Payment escrowed successfully',
      txHash: tx.hash
    });

  } catch (error) {
    console.error('Escrow error:', error);
    res.status(500).json({
      error: 'Failed to escrow payment',
      message: error.message
    });
  }
});

/**
 * @route   POST /api/blockchain/release-payment
 * @desc    Release escrowed payment to farmer
 * @access  Public
 */
router.post('/release-payment', async (req, res) => {
  try {
    const { batchId, buyerAddress, privateKey } = req.body;

    if (!batchId || !buyerAddress || !privateKey) {
      return res.status(400).json({
        error: 'Missing required fields'
      });
    }

    if (!contract) {
      return res.status(503).json({
        error: 'Blockchain service unavailable'
      });
    }

    const wallet = new ethers.Wallet(privateKey, provider);
    const contractWithSigner = contract.connect(wallet);

    const tx = await contractWithSigner.releasePayment(batchId);
    await tx.wait();

    res.json({
      success: true,
      message: 'Payment released to farmer',
      txHash: tx.hash
    });

  } catch (error) {
    console.error('Release error:', error);
    res.status(500).json({
      error: 'Failed to release payment',
      message: error.message
    });
  }
});

/**
 * @route   GET /api/blockchain/transactions/:batchId
 * @desc    Get transaction history for a batch
 * @access  Public
 */
router.get('/transactions/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;

    if (!contract) {
      return res.status(503).json({
        error: 'Blockchain service unavailable'
      });
    }

    const transactions = await contract.getBatchTransactions(batchId);

    res.json({
      success: true,
      data: transactions.map(tx => ({
        batchId: tx.batchId,
        from: tx.from,
        to: tx.to,
        amount: ethers.formatEther(tx.amount),
        timestamp: new Date(Number(tx.timestamp) * 1000).toISOString(),
        type: tx.txType
      }))
    });

  } catch (error) {
    console.error('Transaction fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch transactions',
      message: error.message
    });
  }
});

/**
 * @route   POST /api/blockchain/validate-msp
 * @desc    Validate if price meets MSP
 * @access  Public
 */
router.post('/validate-msp', async (req, res) => {
  try {
    const { cropType, offeredPrice, quantity } = req.body;

    // Load MSP data
    let tnData = {};
    try {
      tnData = require('./tn-subsidies.json');
    } catch (err) {
      try {
        tnData = require('../data/tn-subsidies.json');
      } catch (err2) {
        tnData = { crops: [] };
      }
    }
    const crop = tnData.crops.find(c => c.name === cropType);

    if (!crop || crop.mspRate === 0) {
      return res.json({
        success: true,
        validated: true,
        message: 'No MSP defined for this crop',
        mspRate: 0
      });
    }

    const mspRate = crop.mspRate;
    const totalMSP = mspRate * quantity;
    const totalOffered = offeredPrice * quantity;

    const validated = totalOffered >= totalMSP;

    res.json({
      success: true,
      validated,
      mspRate,
      totalMSP,
      totalOffered,
      difference: totalOffered - totalMSP,
      message: validated 
        ? 'Price meets MSP requirements' 
        : 'Price below MSP - transaction not allowed'
    });

  } catch (error) {
    console.error('MSP validation error:', error);
    res.status(500).json({
      error: 'Failed to validate MSP',
      message: error.message
    });
  }
});

module.exports = router;
