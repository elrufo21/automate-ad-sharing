import type { Locator, Page } from "playwright";

export class AccountSwitcher {
  constructor(private readonly page: Page) {}

  async switchToPage(pageName: string): Promise<void> {
    await this.openProfileMenu();
    await this.openProfilesDialog();
    await this.selectPage(pageName);
    await this.verifyActiveProfile(pageName);
  }

  private async openProfileMenu(): Promise<void> {
    const profileButton = this.page.getByRole("button", {
      name: "Tu perfil",
      exact: true,
    });

    await profileButton.waitFor({
      state: "visible",
    });

    await profileButton.click();
  }

  private async openProfilesDialog(): Promise<void> {
    const viewAllProfilesButton = this.page.getByRole("button", {
      name: "Ver todos los perfiles",
      exact: true,
    });

    await viewAllProfilesButton.waitFor({
      state: "visible",
    });

    await viewAllProfilesButton.click();

    const dialog = this.getProfilesDialog();

    await dialog.waitFor({
      state: "visible",
    });
  }

  private async selectPage(pageName: string): Promise<void> {
    const dialog = this.getProfilesDialog();

    const pageButton = dialog.getByRole("button", {
      name: new RegExp(`^${this.escapeRegExp(pageName)}(?:,|$)`, "i"),
    });

    await pageButton.waitFor({
      state: "visible",
    });

    await pageButton.click();

    await dialog.waitFor({
      state: "hidden",
      timeout: 15000,
    });

    await this.page.waitForLoadState("domcontentloaded");
  }

  private getProfilesDialog(): Locator {
    return this.page.getByRole("dialog", {
      name: "Tus perfiles y páginas",
    });
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  private async verifyActiveProfile(pageName: string): Promise<void> {
    const profileButton = this.page.getByRole("button", {
      name: "Tu perfil",
      exact: true,
    });

    await profileButton.waitFor({
      state: "visible",
    });

    await profileButton.click();

    const activeProfile = this.page
      .getByText(pageName, {
        exact: true,
      })
      .first();

    await activeProfile.waitFor({
      state: "visible",
      timeout: 15000,
    });

    console.log(`✅ El perfil activo ahora es: ${pageName}`);
  }
}
