import type { Locator, Page } from "playwright";

export class PostActions {
  constructor(private readonly page: Page) {}

  /**
   * Abre el primer modal de compartir.
   */
  async publish(): Promise<void> {
    const createPostModal = this.getCreatePostModal();

    await createPostModal.waitFor({
      state: "visible",
      timeout: 20_000,
    });

    const publishButton = createPostModal.locator(
      '[role="button"][aria-label="Publicar"]:visible',
    );

    await publishButton.waitFor({
      state: "visible",
      timeout: 20_000,
    });

    const isDisabled = await publishButton.getAttribute("aria-disabled");

    if (isDisabled === "true") {
      throw new Error("El botón Publicar continúa deshabilitado.");
    }

    await publishButton.click();

    await createPostModal.waitFor({
      state: "hidden",
      timeout: 45_000,
    });

    console.log("✅ Publicación compartida correctamente");
  }
  async openShareModal(): Promise<void> {
    const shareButton = this.page.getByRole("button", {
      name: "Envía esto a tus amigos o publícalo en tu perfil.",
      exact: true,
    });

    await shareButton.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    await shareButton.click();

    const shareModal = this.getShareModal();

    await shareModal.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    console.log("Modal de compartir abierto.");
  }

  /**
   * Dentro del modal de compartir,
   * selecciona la opción para compartir en un grupo.
   */
  async openGroupSelector(): Promise<void> {
    const shareModal = this.getShareModal();

    await shareModal.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    const groupOption = shareModal.getByRole("button", {
      name: "Compartir en un grupo",
      exact: true,
    });

    await groupOption.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    await groupOption.click();

    const searchInput = this.getGroupSearchInput();

    await searchInput.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    console.log("Selector de grupos abierto.");
  }

  /**
   * Busca y selecciona un grupo por su nombre.
   */
  async selectGroup(groupName: string): Promise<void> {
    const normalizedGroupName = groupName.trim();

    if (!normalizedGroupName) {
      throw new Error("El nombre del grupo no puede estar vacío.");
    }

    const searchInput = this.getGroupSearchInput();

    await searchInput.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    await searchInput.fill(normalizedGroupName);

    const groupItem = this.getGroupItem(normalizedGroupName);

    await groupItem.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    await groupItem.click();

    const createPostModal = this.getCreatePostModal();

    await createPostModal.waitFor({
      state: "visible",
      timeout: 15_000,
    });

    console.log(`Grupo seleccionado: ${normalizedGroupName}`);
  }

  /**
   * Escribe el comentario dentro del modal
   * "Crear publicación".
   */
  async writePostMessage(message: string): Promise<void> {
    const normalizedMessage = message.trim();

    if (!normalizedMessage) {
      throw new Error("El mensaje de la publicación no puede estar vacío.");
    }

    const createPostModal = this.getCreatePostModal();

    await createPostModal.waitFor({
      state: "visible",
      timeout: 20_000,
    });

    const editor = createPostModal
      .locator('[contenteditable="true"]:visible')
      .first();

    await editor.waitFor({
      state: "visible",
      timeout: 20_000,
    });

    await editor.click();

    /*
     * Para editores Lexical suele ser más confiable
     * escribir con el teclado que usar fill().
     */
    await this.page.keyboard.insertText(normalizedMessage);

    console.log("✅ Mensaje escrito correctamente");
  }

  /**
   * Flujo completo hasta dejar preparada
   * la publicación para un grupo.
   *
   * Todavía no hace clic en Publicar.
   */
  async preparePostForGroup(groupName: string, message: string): Promise<void> {
    await this.openShareModal();
    await this.openGroupSelector();
    await this.selectGroup(groupName);
    await this.writePostMessage(message);
  }

  private getShareModal(): Locator {
    return this.page.getByRole("dialog").filter({
      has: this.page.getByRole("heading", {
        name: "Compartir",
        exact: true,
      }),
    });
  }

  private getGroupSearchInput(): Locator {
    return this.page.getByRole("textbox", {
      name: "Buscar grupos",
      exact: true,
    });
  }

  private getGroupItem(groupName: string): Locator {
    /*
     * Cada grupo está dentro de un elemento
     * role="listitem", y el contenedor clickeable
     * interno tiene role="button".
     */
    return this.page
      .getByRole("listitem")
      .filter({
        hasText: groupName,
      })
      .getByRole("button")
      .first();
  }

  private getCreatePostModal(): Locator {
    return this.page
      .getByRole("dialog")
      .filter({
        has: this.page.locator('[role="button"][aria-label="Publicar"]'),
      })
      .last();
  }
}
