import type { Page } from "playwright";

export class ManagedPage {
  constructor(private readonly page: Page) {}

  async open(pageUrl: string): Promise<void> {
    await this.page.goto(pageUrl, {
      waitUntil: "domcontentloaded",
    });
  }
}
