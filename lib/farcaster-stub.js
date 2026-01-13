// @farcaster/frame-sdkのスタブモジュール
// このモジュールは、@farcaster/frame-sdkがインストールされていない場合のフォールバックとして使用されます

const stubSDK = {
  context: Promise.resolve({
    user: undefined,
    client: undefined,
  }),
  actions: {
    ready: async () => {},
    openUrl: async (url) => {
      if (typeof window !== 'undefined') {
        window.open(url, '_blank');
      }
    },
    close: async () => {},
  },
};

// CommonJS形式でエクスポート（Next.jsのWebpackで使用）
module.exports = stubSDK;
module.exports.default = stubSDK;

