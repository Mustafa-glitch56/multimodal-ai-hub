import { useState, useCallback, useEffect } from "react";
import { walletIntegration } from "../lib/walletIntegration";

export interface WalletState {
  connected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string;
  isLoading: boolean;
  error: string | null;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    connected: false,
    address: null,
    chainId: null,
    balance: "0",
    isLoading: false,
    error: null,
  });

  // الاتصال بـ MetaMask
  const connectMetaMask = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await walletIntegration.connectMetaMask();
      if (result.success) {
        setState((prev) => ({
          ...prev,
          connected: true,
          address: result.address || null,
          chainId: result.chainId || null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: result.error || "Failed to connect MetaMask",
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: String(error),
      }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // الاتصال بـ Trust Wallet
  const connectTrustWallet = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await walletIntegration.connectTrustWallet();
      if (result.success) {
        setState((prev) => ({
          ...prev,
          connected: true,
          address: result.address || null,
          chainId: result.chainId || null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: result.error || "Failed to connect Trust Wallet",
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: String(error),
      }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // الحصول على الرصيد
  const getBalance = useCallback(async (address: string) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const result = await walletIntegration.getWalletBalance(address);
      setState((prev) => ({
        ...prev,
        balance: result.balance,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: String(error),
      }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // إرسال معاملة
  const sendTransaction = useCallback(
    async (toAddress: string, amount: string) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        const result = await walletIntegration.sendETHTransaction(
          toAddress,
          amount
        );
        if (result.error) {
          setState((prev) => ({
            ...prev,
            error: result.error || null,
            isLoading: false,
          }));
          return null;
        }
        return result;
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: String(error),
        }));
        return null;
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    []
  );

  // توقيع رسالة
  const signMessage = useCallback(
    async (message: string) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        if (!state.address) {
          throw new Error("Wallet not connected");
        }
        const result = await walletIntegration.signMessage(
          message,
          state.address
        );
        if (result.error) {
          setState((prev) => ({
            ...prev,
            error: result.error || null,
            isLoading: false,
          }));
          return null;
        }
        return result.signature;
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: String(error),
        }));
        return null;
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [state.address]
  );

  // تبديل الشبكة
  const switchNetwork = useCallback(async (chainId: number) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await walletIntegration.switchNetwork(chainId);
      if (result.success) {
        setState((prev) => ({
          ...prev,
          chainId,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          error: result.error || "Failed to switch network",
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: String(error),
      }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // الاستماع لتغييرات المحفظة
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setState((prev) => ({
          ...prev,
          connected: false,
          address: null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          address: accounts[0],
        }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      setState((prev) => ({
        ...prev,
        chainId: parseInt(chainId, 16),
      }));
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  return {
    ...state,
    connectMetaMask,
    connectTrustWallet,
    getBalance,
    sendTransaction,
    signMessage,
    switchNetwork,
  };
}
