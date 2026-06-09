/**
 * @fileoverview Vue 3 plugin for the Easy Payment Gateway.
 *
 * Provides the `install()` method that registers the global configuration
 * via Vue's provide/inject system, making it available to all composables.
 *
 * @example
 * ```ts
 * import { createApp } from "vue";
 * import { EasyPaymentPlugin } from "@easypayment/vuejs";
 * import App from "./App.vue";
 *
 * const app = createApp(App);
 *
 * app.use(EasyPaymentPlugin, {
 *   apiKey: "ep_live_your_api_key",
 *   baseUrl: "https://api.easypayment.io",
 *   createEndpoint: "/api/easypayment/create",
 *   verifyEndpoint: "/api/easypayment/verify",
 * });
 *
 * app.mount("#app");
 * ```
 */

import type { App, Plugin } from "vue";
import type { EasyPaymentConfig } from "./types";

// ---------------------------------------------------------------------------
// Injection key
// ---------------------------------------------------------------------------

/**
 * Symbol used as the Vue provide/inject key for the Easy Payment config.
 * Composables use this key to retrieve the global configuration.
 */
export const EASY_PAYMENT_CONFIG_KEY: InjectionKey<EasyPaymentConfig> =
  Symbol("EasyPaymentConfig");

// We need InjectionKey from Vue — import it.
import type { InjectionKey } from "vue";

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------

/**
 * Easy Payment Vue 3 plugin.
 *
 * Call `app.use(EasyPaymentPlugin, config)` during application setup
 * to make the configuration available to all composables and components.
 */
export const EasyPaymentPlugin: Plugin = {
  install(app: App, options: EasyPaymentConfig) {
    if (!options.apiKey) {
      console.warn(
        "[EasyPayment] Plugin installed without an `apiKey`. " +
          "Payment operations will fail until a valid key is provided."
      );
    }

    // Merge with defaults.
    const config: EasyPaymentConfig = {
      apiKey: options.apiKey,
      baseUrl: options.baseUrl ?? "https://api.easypayment.io",
      timeout: options.timeout ?? 30_000,
      createEndpoint: options.createEndpoint ?? "/api/easypayment/create",
      verifyEndpoint: options.verifyEndpoint ?? "/api/easypayment/verify",
      webhookSecret: options.webhookSecret,
    };

    // Provide globally.
    app.provide(EASY_PAYMENT_CONFIG_KEY, config);

    // Also set as a global property for convenience (e.g., `this.$easyPayment`).
    app.config.globalProperties.$easyPayment = config;
  },
};

/**
 * Augment the Vue global properties type so TypeScript recognises
 * `this.$easyPayment` inside Options API components.
 */
declare module "vue" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ComponentCustomProperties {
    $easyPayment: EasyPaymentConfig;
  }
}
