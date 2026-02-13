import axios from "axios";

/**
 * نظام التحقق من Blockchain الحقيقي
 * يدعم Ethereum, Bitcoin, Litecoin, Tron, USDT
 */

// ==================== CONFIGURATION ====================

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "YourEtherscanAPIKey";
const BLOCKCHAIR_API_KEY = process.env.BLOCKCHAIR_API_KEY || "YourBlockchairAPIKey";

const BLOCKCHAIN_CONFIGS = {
  ethereum: {
    name: "Ethereum",
    symbol: "ETH",
    explorerUrl: "https://etherscan.io",
    apiUrl: "https://api.etherscan.io/api",
    decimals: 18,
  },
  usdt_ethereum: {
    name: "USDT (Ethereum)",
    symbol: "USDT",
    explorerUrl: "https://etherscan.io",
    apiUrl: "https://api.etherscan.io/api",
    contractAddress: "0xdac17f958d2ee523a2206206994597c13d831ec7",
    decimals: 6,
  },
  bitcoin: {
    name: "Bitcoin",
    symbol: "BTC",
    explorerUrl: "https://blockchair.com/bitcoin",
    apiUrl: "https://api.blockchair.com/bitcoin",
    decimals: 8,
  },
  litecoin: {
    name: "Litecoin",
    symbol: "LTC",
    explorerUrl: "https://blockchair.com/litecoin",
    apiUrl: "https://api.blockchair.com/litecoin",
    decimals: 8,
  },
  tron: {
    name: "Tron",
    symbol: "TRX",
    explorerUrl: "https://tronscan.org",
    apiUrl: "https://api.trongrid.io",
    decimals: 6,
  },
  usdt_tron: {
    name: "USDT (Tron)",
    symbol: "USDT",
    explorerUrl: "https://tronscan.org",
    apiUrl: "https://api.trongrid.io",
    contractAddress: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
    decimals: 6,
  },
};

// ==================== ETHEREUM VERIFICATION ====================

/**
 * التحقق من معاملة Ethereum باستخدام Etherscan
 */
export async function verifyEthereumTransaction(
  txHash: string
): Promise<{
  valid: boolean;
  status: "success" | "pending" | "failed";
  from: string;
  to: string;
  value: string;
  gasUsed: string;
  blockNumber: number;
  timestamp: number;
  error?: string;
}> {
  try {
    const response = await axios.get(BLOCKCHAIN_CONFIGS.ethereum.apiUrl, {
      params: {
        module: "transaction",
        action: "gettxreceipt",
        txhash: txHash,
        apikey: ETHERSCAN_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data.status === "0" || !response.data.result) {
      return {
        valid: false,
        status: "failed",
        from: "",
        to: "",
        value: "0",
        gasUsed: "0",
        blockNumber: 0,
        timestamp: 0,
        error: "Transaction not found",
      };
    }

    const tx = response.data.result;
    const status = tx.status === "1" ? "success" : "failed";

    return {
      valid: status === "success",
      status,
      from: tx.from,
      to: tx.to,
      value: (parseInt(tx.value) / Math.pow(10, 18)).toString(),
      gasUsed: tx.gasUsed,
      blockNumber: parseInt(tx.blockNumber),
      timestamp: parseInt(tx.timeStamp) * 1000,
    };
  } catch (error) {
    console.error("Ethereum verification error:", error);
    return {
      valid: false,
      status: "failed",
      from: "",
      to: "",
      value: "0",
      gasUsed: "0",
      blockNumber: 0,
      timestamp: 0,
      error: String(error),
    };
  }
}

/**
 * التحقق من معاملة USDT على Ethereum
 */
export async function verifyUSDTEthereumTransaction(
  txHash: string,
  expectedAmount: number
): Promise<{
  valid: boolean;
  amount: number;
  from: string;
  to: string;
  blockNumber: number;
  timestamp: number;
  error?: string;
}> {
  try {
    const response = await axios.get(BLOCKCHAIN_CONFIGS.ethereum.apiUrl, {
      params: {
        module: "account",
        action: "tokentx",
        contractaddress: BLOCKCHAIN_CONFIGS.usdt_ethereum.contractAddress,
        txhash: txHash,
        apikey: ETHERSCAN_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data.status === "0" || !response.data.result[0]) {
      return {
        valid: false,
        amount: 0,
        from: "",
        to: "",
        blockNumber: 0,
        timestamp: 0,
        error: "USDT transaction not found",
      };
    }

    const tx = response.data.result[0];
    const amount = parseInt(tx.value) / Math.pow(10, 6);

    return {
      valid: amount >= expectedAmount,
      amount,
      from: tx.from,
      to: tx.to,
      blockNumber: parseInt(tx.blockNumber),
      timestamp: parseInt(tx.timeStamp) * 1000,
    };
  } catch (error) {
    console.error("USDT Ethereum verification error:", error);
    return {
      valid: false,
      amount: 0,
      from: "",
      to: "",
      blockNumber: 0,
      timestamp: 0,
      error: String(error),
    };
  }
}

// ==================== BITCOIN VERIFICATION ====================

/**
 * التحقق من معاملة Bitcoin باستخدام BlockChair
 */
export async function verifyBitcoinTransaction(
  txHash: string,
  expectedAmount: number
): Promise<{
  valid: boolean;
  amount: number;
  from: string[];
  to: string[];
  blockNumber: number;
  timestamp: number;
  confirmations: number;
  error?: string;
}> {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_CONFIGS.bitcoin.apiUrl}/transactions/${txHash}`,
      {
        params: {
          key: BLOCKCHAIR_API_KEY,
        },
        timeout: 10000,
      }
    );

    if (!response.data.data || !response.data.data[txHash]) {
      return {
        valid: false,
        amount: 0,
        from: [],
        to: [],
        blockNumber: 0,
        timestamp: 0,
        confirmations: 0,
        error: "Bitcoin transaction not found",
      };
    }

    const tx = response.data.data[txHash];
    const amount = tx.output_total / Math.pow(10, 8);

    return {
      valid: amount >= expectedAmount,
      amount,
      from: tx.inputs.map((input: any) => input.recipient),
      to: tx.outputs.map((output: any) => output.recipient),
      blockNumber: tx.block_id,
      timestamp: tx.time * 1000,
      confirmations: tx.confirmations || 0,
    };
  } catch (error) {
    console.error("Bitcoin verification error:", error);
    return {
      valid: false,
      amount: 0,
      from: [],
      to: [],
      blockNumber: 0,
      timestamp: 0,
      confirmations: 0,
      error: String(error),
    };
  }
}

// ==================== LITECOIN VERIFICATION ====================

/**
 * التحقق من معاملة Litecoin باستخدام BlockChair
 */
export async function verifyLitecoinTransaction(
  txHash: string,
  expectedAmount: number
): Promise<{
  valid: boolean;
  amount: number;
  from: string[];
  to: string[];
  blockNumber: number;
  timestamp: number;
  confirmations: number;
  error?: string;
}> {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_CONFIGS.litecoin.apiUrl}/transactions/${txHash}`,
      {
        params: {
          key: BLOCKCHAIR_API_KEY,
        },
        timeout: 10000,
      }
    );

    if (!response.data.data || !response.data.data[txHash]) {
      return {
        valid: false,
        amount: 0,
        from: [],
        to: [],
        blockNumber: 0,
        timestamp: 0,
        confirmations: 0,
        error: "Litecoin transaction not found",
      };
    }

    const tx = response.data.data[txHash];
    const amount = tx.output_total / Math.pow(10, 8);

    return {
      valid: amount >= expectedAmount,
      amount,
      from: tx.inputs.map((input: any) => input.recipient),
      to: tx.outputs.map((output: any) => output.recipient),
      blockNumber: tx.block_id,
      timestamp: tx.time * 1000,
      confirmations: tx.confirmations || 0,
    };
  } catch (error) {
    console.error("Litecoin verification error:", error);
    return {
      valid: false,
      amount: 0,
      from: [],
      to: [],
      blockNumber: 0,
      timestamp: 0,
      confirmations: 0,
      error: String(error),
    };
  }
}

// ==================== TRON VERIFICATION ====================

/**
 * التحقق من معاملة Tron
 */
export async function verifyTronTransaction(
  txHash: string,
  expectedAmount: number
): Promise<{
  valid: boolean;
  amount: number;
  from: string;
  to: string;
  blockNumber: number;
  timestamp: number;
  status: "success" | "failed";
  error?: string;
}> {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_CONFIGS.tron.apiUrl}/v1/transactions/${txHash}`,
      {
        timeout: 10000,
      }
    );

    if (!response.data || !response.data.txID) {
      return {
        valid: false,
        amount: 0,
        from: "",
        to: "",
        blockNumber: 0,
        timestamp: 0,
        status: "failed",
        error: "Tron transaction not found",
      };
    }

    const tx = response.data;
    const contract = tx.raw_data?.contract?.[0];
    const amount =
      (contract?.parameter?.value?.amount || 0) / Math.pow(10, 6);

    return {
      valid: amount >= expectedAmount && tx.ret?.[0]?.contractRet === "Success",
      amount,
      from: contract?.parameter?.value?.owner_address || "",
      to: contract?.parameter?.value?.to_address || "",
      blockNumber: tx.blockNumber || 0,
      timestamp: tx.raw_data?.timestamp || 0,
      status: tx.ret?.[0]?.contractRet === "Success" ? "success" : "failed",
    };
  } catch (error) {
    console.error("Tron verification error:", error);
    return {
      valid: false,
      amount: 0,
      from: "",
      to: "",
      blockNumber: 0,
      timestamp: 0,
      status: "failed",
      error: String(error),
    };
  }
}

/**
 * التحقق من معاملة USDT على Tron
 */
export async function verifyUSDTTronTransaction(
  txHash: string,
  expectedAmount: number
): Promise<{
  valid: boolean;
  amount: number;
  from: string;
  to: string;
  blockNumber: number;
  timestamp: number;
  status: "success" | "failed";
  error?: string;
}> {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_CONFIGS.tron.apiUrl}/v1/transactions/${txHash}`,
      {
        timeout: 10000,
      }
    );

    if (!response.data || !response.data.txID) {
      return {
        valid: false,
        amount: 0,
        from: "",
        to: "",
        blockNumber: 0,
        timestamp: 0,
        status: "failed",
        error: "USDT Tron transaction not found",
      };
    }

    const tx = response.data;
    const contract = tx.raw_data?.contract?.[0];

    // البحث عن معاملة USDT في السجل
    const usdtTransfer = tx.log?.find(
      (log: any) =>
        log.address === BLOCKCHAIN_CONFIGS.usdt_tron.contractAddress
    );

    const amount = usdtTransfer
      ? parseInt(usdtTransfer.data, 16) / Math.pow(10, 6)
      : 0;

    return {
      valid: amount >= expectedAmount && tx.ret?.[0]?.contractRet === "Success",
      amount,
      from: contract?.parameter?.value?.owner_address || "",
      to: contract?.parameter?.value?.to_address || "",
      blockNumber: tx.blockNumber || 0,
      timestamp: tx.raw_data?.timestamp || 0,
      status: tx.ret?.[0]?.contractRet === "Success" ? "success" : "failed",
    };
  } catch (error) {
    console.error("USDT Tron verification error:", error);
    return {
      valid: false,
      amount: 0,
      from: "",
      to: "",
      blockNumber: 0,
      timestamp: 0,
      status: "failed",
      error: String(error),
    };
  }
}

// ==================== UNIVERSAL VERIFICATION ====================

/**
 * التحقق العام من أي معاملة blockchain
 */
export async function verifyTransaction(
  currency: "BTC" | "ETH" | "LTC" | "TRX" | "USDT",
  txHash: string,
  expectedAmount: number,
  network?: "ethereum" | "tron"
): Promise<{
  valid: boolean;
  amount: number;
  currency: string;
  blockNumber: number;
  timestamp: number;
  confirmations?: number;
  status: "success" | "pending" | "failed";
  error?: string;
}> {
  try {
    switch (currency) {
      case "ETH":
        const ethResult = await verifyEthereumTransaction(txHash);
        return {
          valid: ethResult.valid,
          amount: parseFloat(ethResult.value),
          currency: "ETH",
          blockNumber: ethResult.blockNumber,
          timestamp: ethResult.timestamp,
          status: ethResult.status,
          error: ethResult.error,
        };

      case "BTC":
        const btcResult = await verifyBitcoinTransaction(txHash, expectedAmount);
        return {
          valid: btcResult.valid,
          amount: btcResult.amount,
          currency: "BTC",
          blockNumber: btcResult.blockNumber,
          timestamp: btcResult.timestamp,
          confirmations: btcResult.confirmations,
          status: btcResult.confirmations > 0 ? "success" : "pending",
          error: btcResult.error,
        };

      case "LTC":
        const ltcResult = await verifyLitecoinTransaction(
          txHash,
          expectedAmount
        );
        return {
          valid: ltcResult.valid,
          amount: ltcResult.amount,
          currency: "LTC",
          blockNumber: ltcResult.blockNumber,
          timestamp: ltcResult.timestamp,
          confirmations: ltcResult.confirmations,
          status: ltcResult.confirmations > 0 ? "success" : "pending",
          error: ltcResult.error,
        };

      case "TRX":
        const trxResult = await verifyTronTransaction(txHash, expectedAmount);
        return {
          valid: trxResult.valid,
          amount: trxResult.amount,
          currency: "TRX",
          blockNumber: trxResult.blockNumber,
          timestamp: trxResult.timestamp,
          status: trxResult.status,
          error: trxResult.error,
        };

      case "USDT":
        if (network === "ethereum") {
          const usdtEthResult = await verifyUSDTEthereumTransaction(
            txHash,
            expectedAmount
          );
          return {
            valid: usdtEthResult.valid,
            amount: usdtEthResult.amount,
            currency: "USDT",
            blockNumber: usdtEthResult.blockNumber,
            timestamp: usdtEthResult.timestamp,
            status: "success",
            error: usdtEthResult.error,
          };
        } else {
          const usdtTronResult = await verifyUSDTTronTransaction(
            txHash,
            expectedAmount
          );
          return {
            valid: usdtTronResult.valid,
            amount: usdtTronResult.amount,
            currency: "USDT",
            blockNumber: usdtTronResult.blockNumber,
            timestamp: usdtTronResult.timestamp,
            status: usdtTronResult.status,
            error: usdtTronResult.error,
          };
        }

      default:
        return {
          valid: false,
          amount: 0,
          currency,
          blockNumber: 0,
          timestamp: 0,
          status: "failed",
          error: "Unsupported currency",
        };
    }
  } catch (error) {
    console.error("Transaction verification error:", error);
    return {
      valid: false,
      amount: 0,
      currency,
      blockNumber: 0,
      timestamp: 0,
      status: "failed",
      error: String(error),
    };
  }
}

// ==================== EXPORT ====================

export const blockchainVerification = {
  verifyEthereumTransaction,
  verifyUSDTEthereumTransaction,
  verifyBitcoinTransaction,
  verifyLitecoinTransaction,
  verifyTronTransaction,
  verifyUSDTTronTransaction,
  verifyTransaction,
};
