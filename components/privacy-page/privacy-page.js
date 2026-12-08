import { Markdown, onWillStart, useState } from "nodexui";
import { Page } from "../page/page.js";

// Privacy policy page: the standard Vietnamese policy text (privacy.vi.md) drawn by the Nodex Markdown component.
export class PrivacyPage extends Page {
  static template = "page.privacy";
  static components = { ...Page.components, Markdown };
  setup() {
    this.state = useState({ body: "" });
    onWillStart(async () => (this.state.body = await (await fetch(new URL("./privacy.vi.md", import.meta.url))).text()));
  }
}
