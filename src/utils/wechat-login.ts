/**
 * 取得当前微信用户的一次性登录 code，供服务端换 openid。
 * code 不缓存、不写日志。openid 不在客户端出现。
 */

export const WECHAT_LOGIN_INVALID_MESSAGE = "微信登录态无效，请重试";
export const WECHAT_LOGIN_UNSUPPORTED_MESSAGE = "请在微信小程序中登录";

export type WechatLoginCodeResult =
  { ok: true; code: string } | { ok: false; reason: "unsupported" | "failed" };

export function wechatLoginFailureMessage(reason: "unsupported" | "failed"): string {
  return reason === "unsupported" ? WECHAT_LOGIN_UNSUPPORTED_MESSAGE : WECHAT_LOGIN_INVALID_MESSAGE;
}

export function getWechatLoginCode(): Promise<WechatLoginCodeResult> {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    uni.login({
      provider: "weixin",
      success(res) {
        const code = res.code?.trim();
        resolve(code ? { ok: true, code } : { ok: false, reason: "failed" });
      },
      fail() {
        resolve({ ok: false, reason: "failed" });
      },
    });
    // #endif
    // #ifndef MP-WEIXIN
    resolve({ ok: false, reason: "unsupported" });
    // #endif
  });
}
