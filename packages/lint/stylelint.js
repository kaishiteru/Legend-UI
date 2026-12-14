// Stylelint rules for Legend UI. Use: { plugins: ['eslint-plugin-legend/stylelint'], rules: recommended }.
import stylelint from 'stylelint';
import { FONT_SIZE_VAR, MESSAGES, TYPE_VAR, findRawColor, findRawTime, findUnknownToken, isSpaceValue, splitValue } from './shared.js';

const { createPlugin, utils } = stylelint;

const COLOR_PROPS = /^(color|background|border|outline|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration|column-rule)/;
const TIME_PROPS = /^(transition|animation)(-duration|-delay)?$/;
const SPACE_PROPS = /^(margin|padding)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$|^(row-|column-)?gap$/;

function makeRule(name, message, check) {
  const ruleName = `legend/${name}`;
  const messages = utils.ruleMessages(ruleName, { rejected: message });
  const rule = (enabled) => (root, result) => {
    if (!utils.validateOptions(result, ruleName, { actual: enabled, possible: [true] })) return;
    root.walkDecls((decl) => {
      const found = check(decl);
      if (found) utils.report({ ruleName, result, node: decl, message: messages.rejected(found) });
    });
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  return createPlugin(ruleName, rule);
}

const plugins = [
  makeRule('no-raw-color', MESSAGES.color, (decl) => findRawColor(decl.value, { named: COLOR_PROPS.test(decl.prop) })),
  // Both where a variable is used and where one is declared: only the token file may define a --lgd- name.
  makeRule('known-token', MESSAGES.token, (decl) => findUnknownToken(`${decl.prop} ${decl.value}`)),
  makeRule('spacing-scale', MESSAGES.space, (decl) =>
    SPACE_PROPS.test(decl.prop) ? splitValue(decl.value).find((part) => !isSpaceValue(part)) : null,
  ),
  makeRule('font-size-roles', MESSAGES.fontSize, (decl) => {
    const value = decl.value.trim();
    if (decl.prop === 'font-size') return value === 'inherit' || FONT_SIZE_VAR.test(value) ? null : value;
    if (decl.prop === 'font') return value === 'inherit' || TYPE_VAR.test(value) ? null : value;
    return null;
  }),
  // Reported once per rule, on its first declaration.
  makeRule('no-theme-selector', MESSAGES.themeSelector, (decl) => {
    const selector = decl.parent?.selector;
    return selector && decl.parent.first === decl && /\[data-(theme|mode)\b/.test(selector) ? selector.replace(/\s+/g, ' ') : null;
  }),
  makeRule('motion-tokens', MESSAGES.time, (decl) => (TIME_PROPS.test(decl.prop) ? findRawTime(decl.value) : null)),
];

export const recommended = {
  'legend/no-raw-color': true,
  'legend/known-token': true,
  'legend/spacing-scale': true,
  'legend/font-size-roles': true,
  'legend/motion-tokens': true,
  'legend/no-theme-selector': true,
};

export default plugins;
