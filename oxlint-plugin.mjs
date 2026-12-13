import { definePlugin, defineRule } from 'vite-plus/lint/plugins';

const newlineBeforeReturn = defineRule({
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
  },
  create(context) {
    const { sourceCode } = context;

    return {
      ReturnStatement(node) {
        const { parent } = node;
        const statements = parent.type === 'SwitchCase' ? parent.consequent : parent.body;
        if (!Array.isArray(statements) || statements[0] === node) {
          return;
        }

        const previousLine = sourceCode.getTokenBefore(node).loc.end.line;
        const returnLine = node.loc.start.line;
        const comments = sourceCode.getCommentsBefore(node);

        // Only whitespace between tokens and comments counts as a blank line.
        let lastLine = previousLine;
        for (const comment of comments) {
          if (comment.loc.start.line > lastLine + 1) {
            return;
          }
          lastLine = comment.loc.end.line;
        }
        if (returnLine > lastLine + 1) {
          return;
        }

        context.report({
          node,
          message: 'Expected newline before return statement.',
          fix(fixer) {
            // Leave placement to the author when a comment may describe the return.
            if (comments.length && (lastLine !== previousLine || lastLine === returnLine)) {
              return null;
            }

            const newline = sourceCode.text.includes('\r\n') ? '\r\n' : '\n';

            return fixer.insertTextBefore(node, returnLine === previousLine ? newline.repeat(2) : newline);
          },
        });
      },
    };
  },
});

const noRestrictedSyntax = defineRule({
  meta: {
    type: 'suggestion',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: { selector: { type: 'string' }, message: { type: 'string' } },
        required: ['selector', 'message'],
        additionalProperties: false,
      },
    },
  },
  create(context) {
    return Object.fromEntries(context.options.map(({ selector, message }) => [selector, (node) => context.report({ node, message })]));
  },
});

export default definePlugin({
  meta: { name: 'project' },
  rules: {
    'newline-before-return': newlineBeforeReturn,
    'no-restricted-syntax': noRestrictedSyntax,
  },
});
