import "dotenv/config";
import { existsSync } from "node:fs";

import { BrowserManager } from "./browser/BrowserManager";
import { NavigationSession } from "./browser/NavigationSession";

import { AuthenticationManager } from "./facebook/AuthenticationManager";
import { ManagedPage } from "./facebook/ManagedPage";
import { AccountSwitcher } from "./facebook/AccountSwitcher";
import { PostActions } from "./facebook/PostActions";

import {
  FACEBOOK_GROUPS,
  type FacebookGroupConfig,
} from "./config/facebook-groups";

async function waitForEnter(): Promise<void> {
  console.log("Presiona Enter para cerrar...");

  await new Promise<void>((resolve) => {
    process.stdin.once("data", () => resolve());
  });
}

async function main(): Promise<void> {
  const browserManager = new BrowserManager();

  let session: NavigationSession | null = null;

  try {
    const storagePath = "storage/facebook-auth.json";

    const publicationUrl = "https://www.facebook.com/share/p/1McYch9LKJ/";

    await browserManager.initialize();

    const browser = browserManager.getBrowser();

    const storedSessionExists = existsSync(storagePath);

    session = new NavigationSession(
      browser,
      storedSessionExists ? storagePath : undefined,
    );

    await session.initialize();

    const page = session.getPage();

    const authenticationManager = new AuthenticationManager(page, storagePath);

    const accountSwitcher = new AccountSwitcher(page);

    const managedPage = new ManagedPage(page);

    const postActions = new PostActions(page);

    await authenticationManager.ensureAuthenticated();

    await accountSwitcher.switchToPage("ERufO");

    console.log("✅ Cambio de perfil completado");

    await managedPage.open(publicationUrl);

    console.log("✅ Publicación abierta");

    const enabledGroups = FACEBOOK_GROUPS.filter((group) => group.enabled);

    if (enabledGroups.length === 0) {
      console.log("⚠️ No existen grupos habilitados para compartir.");

      await waitForEnter();

      return;
    }

    for (const group of enabledGroups) {
      try {
        console.log(`🚀 Compartiendo en: ${group.name}`);

        await postActions.openShareModal();

        await postActions.openGroupSelector();

        await postActions.selectGroup(group.name);

        await postActions.writePostMessage(group.message);

        await postActions.publish();

        console.log(`✅ Compartido en: ${group.name}`);
      } catch (error) {
        console.error(`❌ Error compartiendo en "${group.name}":`, error);
      }
    }

    console.log(`📍 URL actual: ${page.url()}`);

    await waitForEnter();
  } catch (error) {
    console.error("❌ La automatización falló:", error);

    process.exitCode = 1;
  } finally {
    if (session) {
      await session.close();
    }

    await browserManager.close();
  }
}

void main();
