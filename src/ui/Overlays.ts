export class OverlayManager {
  private readonly document: Document;
  private noticeTimer = 0;

  constructor(documentRef: Document) {
    this.document = documentRef;
    window.addEventListener("armedrally:notice", this.onNotice as EventListener);
    window.addEventListener("armedrally:restart", this.onRestart);
  }

  private readonly onRestart = (): void => {
    // The main game owns the race manager and listens for the same restart event.
  };

  private readonly onNotice = (event: CustomEvent<string>): void => {
    this.showNotice(typeof event.detail === "string" ? event.detail : "Notice");
  };

  showNotice(message: string, durationMs = 2600): void {
    const element = this.document.getElementById("notice");
    if (!element) return;
    element.textContent = message;
    element.hidden = false;
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => { element.hidden = true; }, durationMs);
  }

  showResults(text: string): void {
    const panel = this.document.getElementById("results");
    const content = this.document.getElementById("results-content");
    if (content) content.textContent = text;
    if (panel) panel.hidden = false;
  }

  hideResults(): void {
    const panel = this.document.getElementById("results");
    if (panel) panel.hidden = true;
  }

  dispose(): void {
    window.removeEventListener("armedrally:notice", this.onNotice as EventListener);
    window.removeEventListener("armedrally:restart", this.onRestart);
    window.clearTimeout(this.noticeTimer);
  }
}
