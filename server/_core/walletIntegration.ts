import { ethers } from "ethers";

/**
 * نظام تكامل محافظ الويب
 * يدعم MetaMask و Trust Wallet و WalletConnect
 */

// ==================== CONFIGURATION ====================

const NETWORK_CONFIG = {
  ethereum: {
    chainId: 1,
    name: "Ethereum Mainnet",
    rpcUrl: "https://eth-mainnet.g.alchemy.com/v2/demo",
    explorerUrl: "https://etherscan.io",
  },
  bsc: {
    chainId: 56,
    name: "Binance Smart Chain",
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
  },
  polygon: {
    chainId: 137,
    name: "Polygon",
    rpcUrl: "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
  },
  tron: {
    chainId: 0,
    name: "Tron",
    rpcUrl: "https://api.trongrid.io",
    explorerUrl: "https://tronscan.org",
  },
};

const SUPPORTED_TOKENS = {
  USDT_ETHEREUM: {
    address: "0xdac17f958d2ee523a2206206994597c13d831ec7",
    decimals: 6,
    symbol: "USDT",
    network: "ethereum",
  },
  USDT_BSC: {
    address: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    symbol: "USDT",
    network: "bsc",
  },
  USDT_POLYGON: {
    address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    decimals: 6,
    symbol: "USDT",
    network: "polygon",
  },
};

// ==================== WALLET CONNECTION ====================

/**
 * الاتصال بـ MetaMask
 */
export async function connectMetaMask(): Promise<{
  success: boolean;
  address?: string;
  chainId?: number;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        success: false,
        error: "MetaMask is not installed",
      };
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    return {
      success: true,
      address: accounts[0],
      chainId: parseInt(chainId, 16),
    };
  } catch (error) {
    console.error("MetaMask connection error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

/**
 * الاتصال بـ Trust Wallet
 */
export async function connectTrustWallet(): Promise<{
  success: boolean;
  address?: string;
  chainId?: number;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        success: false,
        error: "Trust Wallet is not installed",
      };
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    return {
      success: true,
      address: accounts[0],
      chainId: parseInt(chainId, 16),
    };
  } catch (error) {
    console.error("Trust Wallet connection error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

/**
 * الاتصال بـ WalletConnect
 */
export async function connectWalletConnect(): Promise<{
  success: boolean;
  address?: string;
  chainId?: number;
  error?: string;
}> {
  try {
    // يتطلب مكتبة WalletConnect
    return {
      success: false,
      error: "WalletConnect integration requires additional setup",
    };
  } catch (error) {
    console.error("WalletConnect connection error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

// ==================== ACCOUNT MANAGEMENT ====================

/**
 * الحصول على رصيد المحفظة
 */
export async function getWalletBalance(
  address: string,
  network: string = "ethereum"
): Promise<{
  balance: string;
  balanceInUSD?: number;
  error?: string;
}> {
  try {
    const provider = new ethers.JsonRpcProvider(
      NETWORK_CONFIG[network as keyof typeof NETWORK_CONFIG].rpcUrl
    );

    const balance = await provider.getBalance(address);
    const balanceInEth = ethers.formatEther(balance);

    return {
      balance: balanceInEth,
    };
  } catch (error) {
    console.error("Failed to get wallet balance:", error);
    return {
      balance: "0",
      error: String(error),
    };
  }
}

/**
 * الحصول على رصيد التوكن
 */
export async function getTokenBalance(
  address: string,
  tokenAddress: string,
  network: string = "ethereum"
): Promise<{
  balance: string;
  error?: string;
}> {
  try {
    const provider = new ethers.JsonRpcProvider(
      NETWORK_CONFIG[network as keyof typeof NETWORK_CONFIG].rpcUrl
    );

    // ERC20 ABI
    const erc20ABI = [
      "function balanceOf(address owner) view returns (uint256)",
      "function decimals() view returns (uint8)",
    ];

    const contract = new ethers.Contract(tokenAddress, erc20ABI, provider);
    const balance = await contract.balanceOf(address);
    const decimals = await contract.decimals();

    const formattedBalance = ethers.formatUnits(balance, decimals);

    return {
      balance: formattedBalance,
    };
  } catch (error) {
    console.error("Failed to get token balance:", error);
    return {
      balance: "0",
      error: String(error),
    };
  }
}

// ==================== TRANSACTION SIGNING ====================

/**
 * توقيع رسالة
 */
export async function signMessage(
  message: string,
  address: string
): Promise<{
  signature?: string;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const signature = await window.ethereum.request({
      method: "personal_sign",
      params: [ethers.toUtf8Bytes(message), address],
    });

    return {
      signature,
    };
  } catch (error) {
    console.error("Message signing error:", error);
    return {
      error: String(error),
    };
  }
}

/**
 * التحقق من التوقيع
 */
export function verifySignature(
  message: string,
  signature: string,
  address: string
): boolean {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

// ==================== DIRECT PAYMENT ====================

/**
 * إرسال معاملة ETH مباشرة
 */
export async function sendETHTransaction(
  toAddress: string,
  amount: string,
  privateKey?: string
): Promise<{
  txHash?: string;
  status?: string;
  error?: string;
}> {
  try {
    if (!window.ethereum && !privateKey) {
      return {
        error: "Wallet is not connected and no private key provided",
      };
    }

    let tx;

    if (privateKey) {
      // استخدام المفتاح الخاص (غير آمن - للاختبار فقط)
      const provider = new ethers.JsonRpcProvider(
        NETWORK_CONFIG.ethereum.rpcUrl
      );
      const wallet = new ethers.Wallet(privateKey, provider);

      tx = await wallet.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amount),
      });
    } else {
      // استخدام MetaMask
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: (window.ethereum as any).selectedAddress,
            to: toAddress,
            value: ethers.toBeHex(ethers.parseEther(amount)),
          },
        ],
      });

      return {
        txHash,
        status: "pending",
      };
    }

    return {
      txHash: tx.hash,
      status: "pending",
    };
  } catch (error) {
    console.error("ETH transaction error:", error);
    return {
      error: String(error),
    };
  }
}

/**
 * إرسال معاملة التوكن (USDT)
 */
export async function sendTokenTransaction(
  toAddress: string,
  amount: string,
  tokenAddress: string,
  decimals: number = 6
): Promise<{
  txHash?: string;
  status?: string;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const erc20ABI = [
      "function transfer(address to, uint256 amount) returns (bool)",
    ];

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(tokenAddress, erc20ABI, signer);

    const amountInUnits = ethers.parseUnits(amount, decimals);
    const tx = await contract.transfer(toAddress, amountInUnits);

    return {
      txHash: tx.hash,
      status: "pending",
    };
  } catch (error) {
    console.error("Token transaction error:", error);
    return {
      error: String(error),
    };
  }
}

// ==================== SMART CONTRACT INTERACTION ====================

/**
 * استدعاء دالة في عقد ذكي
 */
export async function callSmartContract(
  contractAddress: string,
  abi: any[],
  functionName: string,
  args: any[] = [],
  value: string = "0"
): Promise<{
  result?: any;
  txHash?: string;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(contractAddress, abi, signer);

    const tx = await contract[functionName](...args, {
      value: ethers.parseEther(value),
    });

    return {
      txHash: tx.hash,
    };
  } catch (error) {
    console.error("Smart contract call error:", error);
    return {
      error: String(error),
    };
  }
}

// ==================== NETWORK MANAGEMENT ====================

/**
 * تبديل الشبكة
 */
export async function switchNetwork(
  chainId: number
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        success: false,
        error: "Wallet is not connected",
      };
    }

    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: ethers.toBeHex(chainId) }],
    });

    return {
      success: true,
    };
  } catch (error: any) {
    if (error.code === 4902) {
      // الشبكة غير موجودة، طلب إضافتها
      return {
        success: false,
        error: "Network not found. Please add it manually.",
      };
    }
    console.error("Network switch error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

/**
 * إضافة شبكة مخصصة
 */
export async function addNetwork(
  chainId: number,
  chainName: string,
  rpcUrl: string,
  symbol: string,
  explorerUrl: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!window.ethereum) {
      return {
        success: false,
        error: "Wallet is not connected",
      };
    }

    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ethers.toBeHex(chainId),
          chainName,
          rpcUrls: [rpcUrl],
          nativeCurrency: {
            name: symbol,
            symbol,
            decimals: 18,
          },
          blockExplorerUrls: [explorerUrl],
        },
      ],
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Add network error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

// ==================== TRANSACTION MONITORING ====================

/**
 * مراقبة حالة المعاملة
 */
export async function monitorTransaction(
  txHash: string,
  network: string = "ethereum"
): Promise<{
  status?: "pending" | "success" | "failed";
  blockNumber?: number;
  gasUsed?: string;
  error?: string;
}> {
  try {
    const provider = new ethers.JsonRpcProvider(
      NETWORK_CONFIG[network as keyof typeof NETWORK_CONFIG].rpcUrl
    );

    const receipt = await provider.getTransactionReceipt(txHash);

    if (!receipt) {
      return {
        status: "pending",
      };
    }

    return {
      status: receipt.status === 1 ? "success" : "failed",
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    };
  } catch (error) {
    console.error("Transaction monitoring error:", error);
    return {
      error: String(error),
    };
  }
}

// ==================== EXPORT ====================

export const walletIntegration = {
  connectMetaMask,
  connectTrustWallet,
  connectWalletConnect,
  getWalletBalance,
  getTokenBalance,
  signMessage,
  verifySignature,
  sendETHTransaction,
  sendTokenTransaction,
  callSmartContract,
  switchNetwork,
  addNetwork,
  monitorTransaction,
  NETWORK_CONFIG,
  SUPPORTED_TOKENS,
};

// ==================== WINDOW TYPES ====================

declare global {
  interface Window {
    ethereum?: any;
  }
}
