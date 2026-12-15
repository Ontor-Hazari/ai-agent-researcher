import { chromium, type Browser, type Page } from "playwright";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

let browser: Browser | undefined;
let page: Page | undefined;

export const launchBrowser = tool(
  async () => {
    browser = await chromium.launch({ headless: false });
    page = await browser.newPage();
    return "Browser launched.";
  },
  {
    name: "launch_browser",
    description: "Launch Chromium and open a page.",
    schema: z.object({}),
  }
);

export const navigateToUrl = tool(
  async ({ url }) => {
    if (!page) throw new Error("Launch the browser first.");
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("domcontentloaded", { timeout: 30_000 }).catch(() => {});
    return `Navigated to ${url}`;
  },
  {
    name: "navigate_to_url",
    description: "Navigate to a URL.",
    schema: z.object({ url: z.string() }),
  }
);

export const getPageContent = tool(
  async () => {
    if (!page) throw new Error("Launch the browser first.");
    return await page.locator("body").innerText();
  },
  {
    name: "get_page_content",
    description: "Read visible text from the current page.",
    schema: z.object({}),
  }
);

export const getText = tool(
  async ({ text }) => {
    if (!page) throw new Error("Launch the browser first.");
    return await page.getByText(text, { exact: true }).innerText();
  },
  {
    name: "get_text",
    description: "Get the text of an element with matching visible text.",
    schema: z.object({ text: z.string() }),
  }
);

export const clickElement = tool(
  async ({ description }) => {
    if (!page) throw new Error("Launch the browser first.");
    const exactText = page.getByText(description, { exact: true });
    if ((await exactText.count()) > 0) {
      await exactText.first().click();
    } else {
      const roleElement = page.getByRole("button", { name: description, exact: true });
      if ((await roleElement.count()) > 0) {
        await roleElement.first().click();
      } else {
        await page.getByRole("link", { name: description }).first().click();
      }
    }
    await page.waitForLoadState("domcontentloaded", { timeout: 30_000 }).catch(() => {});
    if (description.toLowerCase() === "login") {
      await page.waitForURL(/.*inventory\.html/, { timeout: 30_000 }).catch(() => {});
    }
    return `Clicked: ${description}`;
  },
  {
    name: "click_element",
    description: "Click an element by its visible text.",
    schema: z.object({ description: z.string() }),
  }
);

export const fillField = tool(
  async ({ label, value }) => {
    if (!page) throw new Error("Launch the browser first.");

    const labelLocator = page.getByLabel(label, { exact: false });
    if ((await labelLocator.count()) > 0) {
      await labelLocator.first().fill(value);
      return `Filled field: ${label}`;
    }

    const placeholderLocator = page.getByPlaceholder(label, { exact: false });
    if ((await placeholderLocator.count()) > 0) {
      await placeholderLocator.first().fill(value);
      return `Filled field: ${label}`;
    }

    const selector =
      label.toLowerCase() === "username"
        ? '[data-test="username"], #user-name, input[name="user-name"]'
        : label.toLowerCase() === "password"
          ? '[data-test="password"], #password, input[name="password"]'
          : `input[name="${label}"]`;

    const field = page.locator(selector).first();
    await field.waitFor({ state: "visible", timeout: 30_000 });
    await field.fill(value);
    return `Filled field: ${label}`;
  },
  {
    name: "fill_field",
    description: "Fill a form field by its accessible label.",
    schema: z.object({ label: z.string(), value: z.string() }),
  }
);

export const takeScreenshot = tool(
  async ({ path }) => {
    if (!page) throw new Error("Launch the browser first.");
    await page.screenshot({ path, fullPage: true });
    return `Screenshot saved to ${path}`;
  },
  {
    name: "take_screenshot",
    description: "Save a screenshot of the current page.",
    schema: z.object({ path: z.string() }),
  }
);

export const typeText = tool(
  async ({ text }) => {
    if (!page) throw new Error("Launch the browser first.");
    await page.keyboard.type(text);
    return `Typed: ${text}`;
  },
  {
    name: "type_text",
    description: "Type text using the keyboard at the currently focused element.",
    schema: z.object({ text: z.string() }),
  }
);

export const closeBrowser = tool(
  async () => {
    await browser?.close();
    browser = undefined;
    page = undefined;
    return "Browser closed.";
  },
  {
    name: "close_browser",
    description: "Close the browser.",
    schema: z.object({}),
  }
);