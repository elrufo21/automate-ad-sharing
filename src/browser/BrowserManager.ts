import { Browser, chromium } from "playwright";

export class BrowserManager {
  private browser: Browser | null = null;

  async initialize(): Promise<void> {
    if (this.browser) {
      return;
    }

    this.browser = await chromium.launch({
      headless: false,
    });
  }

  getBrowser(): Browser {
    if (!this.browser) {
      throw new Error(
        "BrowserManager no está inicializado. Ejecuta initialize() antes de obtener el navegador.",
      );
    }

    return this.browser;
  }

  async close(): Promise<void> {
    if (!this.browser) {
      return;
    }

    await this.browser.close();
    this.browser = null;
  }
}
