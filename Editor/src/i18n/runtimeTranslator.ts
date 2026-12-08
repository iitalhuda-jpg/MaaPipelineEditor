import { AR_DICTIONARY } from "./ar-dictionary";

/**
 * 运行时界面翻译：仅修改 DOM 中的可见文本与常用属性，不改动任何源码。
 * 源码保持中文，升级上游版本后无需重新翻译，只需维护 ar-dictionary.ts。
 */

const TEXT_ATTRIBUTES = ["aria-label", "placeholder", "title"] as const;
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "INPUT"]);

const dictionary = new Map<string, string>(Object.entries(AR_DICTIONARY));

function translateText(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return value;
  const translated = dictionary.get(trimmed);
  if (translated === undefined) return value;
  return value.replace(trimmed, translated);
}

function translateTextNode(node: Text): void {
  const parent = node.parentElement;
  if (!parent || SKIP_TAGS.has(parent.tagName)) return;
  const next = translateText(node.nodeValue ?? "");
  if (next !== node.nodeValue) node.nodeValue = next;
}

function translateElement(element: Element): void {
  if (SKIP_TAGS.has(element.tagName)) return;
  for (const attribute of TEXT_ATTRIBUTES) {
    const value = element.getAttribute(attribute);
    if (!value) continue;
    const next = translateText(value);
    if (next !== value) element.setAttribute(attribute, next);
  }
}

function translateSubtree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  translateElement(root as Element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let current: Node | null = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) translateTextNode(current as Text);
    else translateElement(current as Element);
    current = walker.nextNode();
  }
}

let started = false;

export function startRuntimeTranslation(): void {
  if (started || typeof document === "undefined") return;
  started = true;
  translateSubtree(document.body);
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        translateTextNode(mutation.target as Text);
      } else if (mutation.type === "attributes") {
        translateElement(mutation.target as Element);
      } else {
        mutation.addedNodes.forEach(node => translateSubtree(node));
      }
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...TEXT_ATTRIBUTES],
  });
}
