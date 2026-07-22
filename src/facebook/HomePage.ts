import type { Page } from "playwright";

export class HomePage {
  constructor(private readonly page: Page) {}

  async openManagedPage(pageUrl: string): Promise<void> {
    await this.page.goto(pageUrl, {
      waitUntil: "domcontentloaded",
    });
  }
}
