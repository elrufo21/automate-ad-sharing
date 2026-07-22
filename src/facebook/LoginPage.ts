import type { Locator, Page } from "playwright";

export type LoginResult = "authenticated" | "verification-required";

export class LoginPage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.locator('input[name="email"]');

    this.passwordInput = page.locator('input[name="pass"]');

    this.loginButton = page.getByRole("button", {
      name: "Iniciar sesión",
    });
  }

  async open(): Promise<void> {
    await this.page.goto("https://www.facebook.com/login", {
      waitUntil: "domcontentloaded",
    });
  }

  async login(email: string, password: string): Promise<LoginResult> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();

    await this.waitForLoginResponse();

    if (this.isVerificationPage()) {
      return "verification-required";
    }

    if (await this.isLoginFormVisible()) {
      throw new Error(
        "Facebook no completó el inicio de sesión. Verifica las credenciales o revisa el mensaje mostrado en pantalla.",
      );
    }

    return "authenticated";
  }
  async isAuthenticated(): Promise<boolean> {
    const loginForm = this.page.locator("#login_form");

    return !(await loginForm.isVisible());
  }
  async waitForManualVerification(): Promise<void> {
    console.log(
      "Confirma el inicio de sesión desde tu dispositivo reconocido.",
    );

    await this.page.waitForFunction(
      () => {
        const path = window.location.pathname.toLowerCase();

        const verificationFinished =
          !path.includes("checkpoint") &&
          !path.includes("two_step_verification");

        const loginForm = document.querySelector("#login_form");

        return verificationFinished && loginForm === null;
      },
      undefined,
      {
        timeout: 5 * 60 * 1000,
      },
    );
  }

  private async waitForLoginResponse(): Promise<void> {
    await this.page.waitForFunction(
      () => {
        const path = window.location.pathname.toLowerCase();

        const verificationPage =
          path.includes("checkpoint") || path.includes("two_step_verification");

        const loginForm = document.querySelector("#login_form");

        return verificationPage || loginForm === null;
      },
      undefined,
      {
        timeout: 30_000,
      },
    );
  }

  private isVerificationPage(): boolean {
    const currentUrl = this.page.url().toLowerCase();

    return (
      currentUrl.includes("checkpoint") ||
      currentUrl.includes("two_step_verification")
    );
  }

  private async isLoginFormVisible(): Promise<boolean> {
    return this.page.locator("#login_form").isVisible();
  }
}
