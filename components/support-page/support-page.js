import { useState } from "nodexui";
import { Alert, AlertDescription, Input, Textarea } from "nodexui";
import { links } from "../../assets/js/content.js";
import { t } from "../../i18n/index.js";
import { Page } from "../page/page.js";

const EMAIL = links.mail.replace("mailto:", "");

// Support page: a feedback form that opens the visitor's mail app with a ready message to the community team.
export class SupportPage extends Page {
  static template = "page.support";
  static components = { ...Page.components, Alert, AlertDescription, Input, Textarea };
  setup() {
    this.email = EMAIL;
    this.state = useState({ name: "", email: "", subject: "", message: "", errors: {}, sent: false });
  }
  // Checks the fields; returns the error texts (empty object when the form is fine).
  validate() {
    const { email, message } = this.state;
    const errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = t("Enter a valid email so we can reply.");
    if (!message.trim()) errors.message = t("Write your message.");
    return errors;
  }
  // Opens the mail app with the form turned into an email to the community team.
  send = () => {
    const { name, email, subject, message } = this.state;
    this.state.errors = this.validate();
    if (Object.keys(this.state.errors).length) return;
    const body = `${message.trim()}\n\n--\n${name.trim()} <${email.trim()}>`;
    const title = subject.trim() || t("Feedback from thebase.vn");
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
    this.state.sent = true;
  };
}
