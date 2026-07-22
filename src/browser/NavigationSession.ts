import type { Browser, BrowserContext, Page } from "playwright";

export class NavigationSession {
  private context: BrowserContext | null = null;
  private page: Page | null = null;

  constructor(
    private readonly browser: Browser,
    private readonly storageStatePath?: string,
  ) {}

  async initialize(): Promise<void> {
    this.context = await this.browser.newContext({
      storageState: this.storageStatePath,
    });

    this.page = await this.context.newPage();
  }
  getPage(): Page {
    if (!this.page) {
      throw new Error(
        "NavigationSession no está inicializada. Ejecuta initialize() antes de obtener la página.",
      );
    }

    return this.page;
  }
  async close(): Promise<void> {
    if (!this.context) {
      return;
    }

    await this.context.close();

    this.page = null;
    this.context = null;
  }
}
