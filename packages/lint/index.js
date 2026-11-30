// eslint-plugin-legend: the Legend UI rules for JS and TSX. Every message says what to do instead.
import { BADGE_TONES, FONT_SIZE_VAR, MESSAGES, TYPE_VAR, WHOLE_COLOR, findRawColor, isSpaceValue, splitValue } from './shared.js';

const COLOR_PROPS = /^(color|background|backgroundColor|border\w*|outline\w*|fill|stroke|boxShadow|caretColor|accentColor|textDecorationColor|columnRuleColor)$/;
const SPACE_PROPS = /^(margin|padding)(Top|Right|Bottom|Left|Inline|Block|InlineStart|InlineEnd|BlockStart|BlockEnd)?$|^(gap|rowGap|columnGap)$/;
const COLOR_ATTRIBUTES = new Set(['color', 'fill', 'stroke', 'bgcolor']);

const keyName = (property) =>
  property.key.type === 'Identifier' && !property.computed ? property.key.name : property.key.type === 'Literal' ? String(property.key.value) : null;
const elementName = (opening) => (opening.name.type === 'JSXIdentifier' ? opening.name.name : null);
const attribute = (opening, name) =>
  opening.attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === name);
const literalValue = (attr) => {
  const value = attr?.value;
  if (!value) return undefined;
  if (value.type === 'Literal') return value.value;
  if (value.type === 'JSXExpressionContainer' && value.expression.type === 'Literal') return value.expression.value;
  return undefined;
};

/** True when any JSX element named `name` sits somewhere inside `node`. */
function containsElement(node, name) {
  if (!node || typeof node !== 'object') return false;
  if (node.type === 'JSXOpeningElement' && elementName(node) === name) return true;
  for (const [key, child] of Object.entries(node)) {
    if (key === 'parent') continue;
    if (Array.isArray(child) ? child.some((item) => containsElement(item, name)) : containsElement(child, name)) return true;
  }
  return false;
}

const rule = (description, messages, create) => ({
  meta: { type: 'problem', docs: { description }, schema: [], messages },
  create,
});

const noRawColor = rule(
  'No raw hex, rgb or named colours outside the token file.',
  { raw: '{{message}}' },
  (context) => {
    const report = (node, found) => context.report({ node, messageId: 'raw', data: { message: MESSAGES.color(found) } });
    const inColorSlot = (node) => {
      const parent = node.parent;
      if (parent?.type === 'Property' && parent.value === node) return COLOR_PROPS.test(keyName(parent) ?? '');
      if (parent?.type === 'JSXAttribute') return COLOR_ATTRIBUTES.has(parent.name.name);
      return false;
    };
    const check = (node, text) => {
      if (typeof text !== 'string') return;
      if (WHOLE_COLOR.test(text)) return report(node, text.trim());
      if (inColorSlot(node)) {
        const found = findRawColor(text, { named: true });
        if (found) report(node, found);
      }
    };
    return {
      Literal: (node) => check(node, node.value),
      TemplateElement: (node) => check(node, node.value.cooked),
    };
  },
);

const spacingScale = rule(
  'Spacing values must be tokens on the 4px scale.',
  { raw: '{{message}}' },
  (context) => ({
    Property(node) {
      if (!SPACE_PROPS.test(keyName(node) ?? '')) return;
      const value = node.value;
      if (value.type !== 'Literal') return;
      if (typeof value.value === 'number') {
        if (value.value !== 0) context.report({ node: value, messageId: 'raw', data: { message: MESSAGES.space(`${value.value}px`) } });
        return;
      }
      if (typeof value.value !== 'string') return;
      const bad = splitValue(value.value).find((part) => !isSpaceValue(part));
      if (bad) context.report({ node: value, messageId: 'raw', data: { message: MESSAGES.space(bad) } });
    },
  }),
);

const fontSizeRoles = rule(
  'Font sizes must be one of the five type roles.',
  { raw: '{{message}}' },
  (context) => ({
    Property(node) {
      const name = keyName(node);
      if (name !== 'fontSize' && name !== 'font') return;
      const value = node.value;
      if (value.type !== 'Literal') return;
      const text = String(value.value).trim();
      const ok = text === 'inherit' || (name === 'fontSize' ? FONT_SIZE_VAR.test(text) : TYPE_VAR.test(text));
      if (!ok) context.report({ node: value, messageId: 'raw', data: { message: MESSAGES.fontSize(typeof value.value === 'number' ? `${text}px` : text) } });
    },
  }),
);

const badgeTone = rule(
  'A Badge tone must be one of the four meanings, never decoration.',
  {
    tone: 'Badge tone "{{tone}}" does not exist. Use critical, caution, success or neutral, each with its meaning. If nothing needs doing, remove the Badge and write plain text.',
    style: 'Do not restyle a Badge with `style`. Pick the tone that matches what the person must do, or remove the Badge and write plain text.',
  },
  (context) => ({
    JSXOpeningElement(node) {
      if (elementName(node) !== 'Badge') return;
      const tone = literalValue(attribute(node, 'tone'));
      if (tone !== undefined && !BADGE_TONES.includes(tone)) context.report({ node, messageId: 'tone', data: { tone: String(tone) } });
      const style = attribute(node, 'style');
      if (style) context.report({ node: style, messageId: 'style' });
    },
  }),
);

const destructiveNeedsSafety = rule(
  'A destructive Button must sit inside a ConfirmSheet or be paired with an Undo.',
  {
    unsafe:
      'A destructive Button needs a safety net. If the action can\'t be taken back, open a <ConfirmSheet> from it and run the action in onConfirm. If it can, run it and show a <Toast onUndo={…}>.',
  },
  (context) => {
    const pending = [];
    let safe = false;
    return {
      JSXOpeningElement(node) {
        const name = elementName(node);
        if (name === 'ConfirmSheet') safe = true;
        if (name === 'Button' && literalValue(attribute(node, 'kind')) === 'destructive') pending.push(node);
      },
      JSXAttribute(node) {
        if (node.name.name === 'onUndo') safe = true;
      },
      'Program:exit'() {
        if (safe) return;
        for (const node of pending) context.report({ node, messageId: 'unsafe' });
      },
    };
  },
);

const aiNeedsLabel = rule(
  'Every AI-generated region needs an AiLabel.',
  {
    unlabelled:
      'This region is marked data-ai but has no AiLabel. Add <AiLabel /> beside its heading, or use <Section ai>, and show the sources of what it says.',
  },
  (context) => ({
    JSXElement(node) {
      if (!attribute(node.openingElement, 'data-ai')) return;
      if (!node.children.some((child) => containsElement(child, 'AiLabel'))) {
        context.report({ node: node.openingElement, messageId: 'unlabelled' });
      }
    },
  }),
);

const plugin = {
  meta: { name: 'eslint-plugin-legend', version: '0.1.0' },
  rules: {
    'no-raw-color': noRawColor,
    'spacing-scale': spacingScale,
    'font-size-roles': fontSizeRoles,
    'badge-tone': badgeTone,
    'destructive-needs-safety': destructiveNeedsSafety,
    'ai-needs-label': aiNeedsLabel,
  },
  configs: {},
};

plugin.configs.recommended = {
  name: 'legend/recommended',
  plugins: { legend: plugin },
  rules: Object.fromEntries(Object.keys(plugin.rules).map((name) => [`legend/${name}`, 'error'])),
};

export default plugin;
