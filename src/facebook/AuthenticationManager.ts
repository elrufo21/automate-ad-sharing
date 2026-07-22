import type { Page } from "playwright";

import { LoginPage } from "./LoginPage";

export class AuthenticationManager {
  private readonly loginPage: LoginPage;

  constructor(
    private readonly page: Page,
    private readonly storagePath: string,
  ) {
    this.loginPage = new LoginPage(page);
  }

  async ensureAuthenticated(): Promise<void> {
    await this.loginPage.open();

    const authenticated = await this.loginPage.isAuthenticated();

    if (authenticated) {
      console.log("La sesión de Facebook continúa activa.");
      return;
    }

    console.log("No existe una sesión válida. Iniciando sesión...");

    const email = process.env.FACEBOOK_EMAIL;
    const password = process.env.FACEBOOK_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "Faltan FACEBOOK_EMAIL o FACEBOOK_PASSWORD en las variables de entorno.",
      );
    }

    await this.loginPage.open();

    const loginResult = await this.loginPage.login(email, password);

    if (loginResult === "verification-required") {
      console.log("Facebook solicita confirmación desde otro dispositivo.");

      await this.loginPage.waitForManualVerification();
    }

    await this.ensureLoginCompleted();
    await this.saveSession();

    console.log("Sesión de Facebook guardada correctamente.");
  }

  private async ensureLoginCompleted(): Promise<void> {
    const authenticated = await this.loginPage.isAuthenticated();

    if (!authenticated) {
      throw new Error(
        "Facebook no completó correctamente el inicio de sesión.",
      );
    }
  }

  private async saveSession(): Promise<void> {
    await this.page.context().storageState({
      path: this.storagePath,
    });
  }
}
