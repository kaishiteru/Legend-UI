// eslint-plugin-legend: the Legend UI rules for JS and TSX. Every message says what to do instead.
import { BADGE_TONES, FONT_SIZE_VAR, MESSAGES, TYPE_VAR, WHOLE_COLOR, findRawColor, findUnknownToken, isSpaceValue, splitValue } from './shared.js';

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

const knownToken = rule(
  'Every --lgd- variable must be a token that exists.',
  { unknown: '{{message}}' },
  (context) => {
    const check = (node, text) => {
      if (typeof text !== 'string') return;
      const found = findUnknownToken(text);
      if (found) context.report({ node, messageId: 'unknown', data: { message: MESSAGES.token(found) } });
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
  'Font sizes must be one of the type roles.',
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

// Labels that say nothing about what happens next. See writing.md.
const VAGUE_LABELS = new Set(['ok', 'okay', 'yes', 'no', 'submit', 'confirm', 'proceed', 'click here', 'here', 'more']);
const LABELLED = new Set(['Button', 'LinkButton']);
const LABEL_PROPS = new Set(['confirmLabel', 'cancelLabel', 'actionLabel']);
const isVague = (text) => typeof text === 'string' && VAGUE_LABELS.has(text.trim().replace(/[.!…]+$/, '').toLowerCase());

const vagueLabel = rule(
  'A button label says what it does.',
  {
    vague:
      'The label "{{label}}" does not say what happens. Name the action and what it acts on, such as "Delete 2 volumes" or "Save changes". The rules for words are in writing.md.',
  },
  (context) => ({
    JSXElement(node) {
      if (!LABELLED.has(elementName(node.openingElement))) return;
      const texts = node.children.filter((child) => child.type !== 'JSXText' || child.value.trim());
      if (texts.length !== 1) return;
      const [only] = texts;
      const label = only.type === 'JSXText' ? only.value : only.type === 'JSXExpressionContainer' && only.expression.type === 'Literal' ? only.expression.value : undefined;
      if (isVague(label)) context.report({ node: only, messageId: 'vague', data: { label: String(label).trim() } });
    },
    JSXAttribute(node) {
      if (!LABEL_PROPS.has(node.name.name)) return;
      const label = literalValue(node);
      if (isVague(label)) context.report({ node, messageId: 'vague', data: { label: String(label).trim() } });
    },
  }),
);

const destructiveNeedsSafety = rule(
  'A destructive Button must sit inside a ConfirmSheet or be paired with an Undo.',
  {
    unsafe:
      'A destructive Button needs a safety net. If the action can\'t be taken back, open a <ConfirmSheet> from it and run the action in onConfirm. If it can, run it and show a <Toast onUndo={â€¦}>.',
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

const stringValue = (attr) => {
  const value = literalValue(attr);
  return typeof value === 'string' ? value : undefined;
};

const newPartNeedsLabel = rule(
  'A NewPart must say its name, its job and why no component fits.',
  {
    missing: 'This NewPart has no `{{prop}}`. Say {{what}}, so the person who reviews new parts can decide what it becomes.',
    vague: 'This NewPart\'s `{{prop}}` is too short to mean anything. Say {{what}}, as a full sentence.',
    name: 'Name this NewPart in lower case with hyphens, like "signature-pad", and use the same name wherever the part appears.',
  },
  (context) => ({
    JSXOpeningElement(node) {
      if (elementName(node) !== 'NewPart') return;
      const asked = {
        name: 'what the part is called',
        job: 'what a person does with it',
        why: 'why no component fits: what is missing, or what had to change',
      };
      for (const [prop, what] of Object.entries(asked)) {
        const attr = attribute(node, prop);
        if (!attr) {
          context.report({ node, messageId: 'missing', data: { prop, what } });
          continue;
        }
        const value = stringValue(attr);
        if (value === undefined) continue;
        if (prop === 'name') {
          if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) context.report({ node: attr, messageId: 'name' });
        } else if (value.trim().split(/\s+/).length < 4) {
          context.report({ node: attr, messageId: 'vague', data: { prop, what } });
        }
      }
    },
  }),
);

/** Every class name written as a string anywhere inside a className attribute. */
function classNamesIn(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  // In `size === 'sm' && 'lgd-button--sm'`, the 'sm' is being compared, not used as a class.
  if (node.type === 'BinaryExpression') return out;
  if (node.type === 'Literal' && typeof node.value === 'string') out.push(...node.value.split(/\s+/).filter(Boolean));
  if (node.type === 'TemplateElement') out.push(...node.value.cooked.split(/\s+/).filter((part) => part && !part.endsWith('-')));
  for (const [key, child] of Object.entries(node)) {
    if (key === 'parent') continue;
    if (Array.isArray(child)) child.forEach((item) => classNamesIn(item, out));
    else if (child && typeof child === 'object' && typeof child.type === 'string') classNamesIn(child, out);
  }
  return out;
}

const noUnlabelledPart = {
  meta: {
    type: 'problem',
    docs: { description: 'A class that is not Legend\'s must belong to a labelled NewPart.' },
    schema: [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: {
      unlabelled:
        'The class "{{name}}" is not part of Legend UI. If a component does this job, use it (see decision-map.md). If none does, wrap the part in <NewPart name job why>, and start its classes with x-.',
      restyle:
        'Do not restyle <{{element}}> with the class "{{name}}". If it needs to look different, build the new look in a <NewPart base="{{element}}"> and say why.',
      outside: 'The class "{{name}}" starts with x-, so it belongs to a new part. Put it on or inside a <NewPart name job why>.',
    },
  },
  create(context) {
    const allow = ['lgd-', ...(context.options[0]?.allow ?? [])];
    const insideNewPart = (node) => {
      for (let at = node; at; at = at.parent) {
        if (at.type === 'JSXElement' && elementName(at.openingElement) === 'NewPart') return true;
      }
      return false;
    };
    // The component a piece of JSX is written in: `function Star() {...}` or `const Star = () => ...`.
    const componentOf = (node) => {
      for (let at = node; at; at = at.parent) {
        if (at.type === 'FunctionDeclaration' && at.id) return at.id.name;
        if (at.type === 'VariableDeclarator' && at.id.type === 'Identifier' && /Function/.test(at.init?.type ?? '')) return at.id.name;
      }
      return null;
    };
    // Which components each component renders, and which are rendered inside a NewPart.
    const renders = new Map();
    const labelledComponents = new Set();
    const waiting = [];
    return {
      JSXOpeningElement(node) {
        const name = elementName(node);
        if (!name || !/^[A-Z]/.test(name) || name === 'NewPart') return;
        if (insideNewPart(node.parent)) labelledComponents.add(name);
        const owner = componentOf(node);
        if (owner) renders.set(owner, (renders.get(owner) ?? new Set()).add(name));
      },
      JSXAttribute(node) {
        if (node.name.name !== 'className') return;
        const opening = node.parent;
        const element = elementName(opening) ?? 'element';
        const labelled = insideNewPart(opening.parent);
        for (const name of classNamesIn(node.value)) {
          if (allow.some((prefix) => name.startsWith(prefix))) continue;
          if (name.startsWith('x-')) {
            // It may still be labelled: a helper component of this file that is rendered inside a NewPart.
            if (!labelled) waiting.push({ node, name, owner: componentOf(node) });
          } else if (/^[A-Z]/.test(element) && element !== 'NewPart') {
            context.report({ node, messageId: 'restyle', data: { name, element } });
          } else {
            context.report({ node, messageId: 'unlabelled', data: { name } });
          }
        }
      },
      'Program:exit'() {
        // A component rendered by a labelled component is labelled too, however deep.
        for (let grew = true; grew; ) {
          grew = false;
          for (const name of [...labelledComponents]) {
            for (const child of renders.get(name) ?? []) {
              if (!labelledComponents.has(child)) {
                labelledComponents.add(child);
                grew = true;
              }
            }
          }
        }
        for (const { node, name, owner } of waiting) {
          if (!owner || !labelledComponents.has(owner)) context.report({ node, messageId: 'outside', data: { name } });
        }
      },
    };
  },
};

const plugin = {
  meta: { name: 'eslint-plugin-legend', version: '0.1.0' },
  rules: {
    'no-raw-color': noRawColor,
    'known-token': knownToken,
    'spacing-scale': spacingScale,
    'font-size-roles': fontSizeRoles,
    'badge-tone': badgeTone,
    'vague-label': vagueLabel,
    'destructive-needs-safety': destructiveNeedsSafety,
    'ai-needs-label': aiNeedsLabel,
    'new-part-needs-label': newPartNeedsLabel,
    'no-unlabelled-part': noUnlabelledPart,
  },
  configs: {},
};

plugin.configs.recommended = {
  name: 'legend/recommended',
  plugins: { legend: plugin },
  rules: Object.fromEntries(Object.keys(plugin.rules).map((name) => [`legend/${name}`, 'error'])),
};

export default plugin;
