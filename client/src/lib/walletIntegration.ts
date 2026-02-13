/**
 * مكتبة تكامل المحافظ الرقمية
 * تدعم MetaMask و Trust Wallet و WalletConnect
 */

// ==================== TYPES ====================

export interface WalletConnectResult {
  success: boolean;
  address?: string;
  chainId?: number;
  error?: string;
}

export interface TransactionResult {
  txHash?: string;
  status?: string;
  error?: string;
}

export interface BalanceResult {
  balance: string;
  error?: string;
}

export interface SignatureResult {
  signature?: string;
  error?: string;
}

// ==================== WALLET CONNECTION ====================

/**
 * الاتصال بـ MetaMask
 */
export async function connectMetaMask(): Promise<WalletConnectResult> {
  try {
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "Window object not available",
      };
    }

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
export async function connectTrustWallet(): Promise<WalletConnectResult> {
  try {
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "Window object not available",
      };
    }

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

// ==================== BALANCE ====================

/**
 * الحصول على رصيد المحفظة
 */
export async function getWalletBalance(
  address: string
): Promise<BalanceResult> {
  try {
    if (!window.ethereum) {
      return {
        balance: "0",
        error: "Wallet is not connected",
      };
    }

    const balance = await window.ethereum.request({
      method: "eth_getBalance",
      params: [address, "latest"],
    });

    // تحويل من Wei إلى ETH
    const balanceInEth = parseInt(balance, 16) / 1e18;

    return {
      balance: balanceInEth.toFixed(4),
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
  tokenAddress: string
): Promise<BalanceResult> {
  try {
    if (!window.ethereum) {
      return {
        balance: "0",
        error: "Wallet is not connected",
      };
    }

    // ERC20 balanceOf signature
    const data =
      "0x70a08231" + address.replace("0x", "").padStart(64, "0");

    const balance = await window.ethereum.request({
      method: "eth_call",
      params: [
        {
          to: tokenAddress,
          data,
        },
        "latest",
      ],
    });

    // تحويل من Hex إلى عدد
    const balanceInUnits = parseInt(balance, 16) / 1e6; // USDT يستخدم 6 decimals

    return {
      balance: balanceInUnits.toFixed(2),
    };
  } catch (error) {
    console.error("Failed to get token balance:", error);
    return {
      balance: "0",
      error: String(error),
    };
  }
}

// ==================== TRANSACTIONS ====================

/**
 * إرسال معاملة ETH
 */
export async function sendETHTransaction(
  toAddress: string,
  amount: string
): Promise<TransactionResult> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    if (!accounts || accounts.length === 0) {
      return {
        error: "No accounts found",
      };
    }

    // تحويل المبلغ من ETH إلى Wei
    const amountInWei = Math.floor(parseFloat(amount) * 1e18).toString(16);

    const txHash = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: accounts[0],
          to: toAddress,
          value: "0x" + amountInWei,
        },
      ],
    });

    return {
      txHash,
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
 * إرسال معاملة التوكن
 */
export async function sendTokenTransaction(
  toAddress: string,
  amount: string,
  tokenAddress: string
): Promise<TransactionResult> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    if (!accounts || accounts.length === 0) {
      return {
        error: "No accounts found",
      };
    }

    // ERC20 transfer function signature
    const amountInUnits = Math.floor(parseFloat(amount) * 1e6).toString(16); // USDT 6 decimals
    const data =
      "0xa9059cbb" +
      toAddress.replace("0x", "").padStart(64, "0") +
      amountInUnits.padStart(64, "0");

    const txHash = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: accounts[0],
          to: tokenAddress,
          data,
        },
      ],
    });

    return {
      txHash,
      status: "pending",
    };
  } catch (error) {
    console.error("Token transaction error:", error);
    return {
      error: String(error),
    };
  }
}

// ==================== SIGNING ====================

/**
 * توقيع رسالة
 */
export async function signMessage(
  message: string,
  address: string
): Promise<SignatureResult> {
  try {
    if (!window.ethereum) {
      return {
        error: "Wallet is not connected",
      };
    }

    const signature = await window.ethereum.request({
      method: "personal_sign",
      params: [message, address],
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

// ==================== NETWORK ====================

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

    const chainIdHex = "0x" + chainId.toString(16);

    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainIdHex }],
    });

    return {
      success: true,
    };
  } catch (error: any) {
    if (error.code === 4902) {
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

// ==================== EXPORT ====================

export const walletIntegration = {
  connectMetaMask,
  connectTrustWallet,
  getWalletBalance,
  getTokenBalance,
  sendETHTransaction,
  sendTokenTransaction,
  signMessage,
  switchNetwork,
};
