'use client';

import { useEffect, useState, useCallback } from 'react';
import type { SDK } from '@farcaster/miniapp-sdk';

type MiniAppContext = {
  user?: {
    fid: number;
    username?: string;
    displayName?: string;
    pfpUrl?: string;
  };
  isSDKLoaded: boolean;
};

export function useMiniApp() {
  const [isReady, setIsReady] = useState(false);
  const [context, setContext] = useState<MiniAppContext>({ isSDKLoaded: false });
  const [error, setError] = useState<string | null>(null);
  const [sdk, setSdk] = useState<SDK | null>(null);

  useEffect(() => {
    const initSDK = async () => {
      // クライアントサイドでのみ実行
      if (typeof window === 'undefined') {
        setIsReady(true);
        return;
      }

      try {
        // Mini App SDKの動的インポート
        const { sdk: miniAppSDK } = await import('@farcaster/miniapp-sdk');

        // SDKの初期化を待つ
        await miniAppSDK.ready;

        setSdk(miniAppSDK);

        // ユーザーコンテキストを取得
        const userContext = miniAppSDK.context?.user;

        if (userContext) {
          setContext({
            user: {
              fid: userContext.fid,
              username: userContext.username,
              displayName: userContext.displayName,
              pfpUrl: userContext.pfpUrl,
            },
            isSDKLoaded: true,
          });
        } else {
          setContext({ isSDKLoaded: true });
        }

        setIsReady(true);
      } catch (err) {
        console.error('Failed to initialize Mini App SDK:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize SDK');
        // フォールバック: SDKなしでも動作可能に
        setContext({ isSDKLoaded: false });
        setIsReady(true);
      }
    };

    initSDK();
  }, []);

  const openUrl = useCallback(async (url: string) => {
    if (!sdk) {
      // SDKが利用できない場合は新しいタブで開く
      if (typeof window !== 'undefined') {
        window.open(url, '_blank');
      }
      return;
    }

    try {
      await sdk.actions.openUrl(url);
    } catch (err) {
      console.error('Failed to open URL:', err);
      // フォールバック: 新しいタブで開く
      if (typeof window !== 'undefined') {
        window.open(url, '_blank');
      }
    }
  }, [sdk]);

  const close = useCallback(async () => {
    if (!sdk) {
      return;
    }

    try {
      await sdk.actions.close();
    } catch (err) {
      console.error('Failed to close:', err);
    }
  }, [sdk]);

  return {
    isReady,
    context,
    error,
    openUrl,
    close,
    sdk,
  };
}
