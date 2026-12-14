/**
 * Claude behavior agent preset: swaps the deployment persona for the prompt this
 * bundle ships, leaving the harness identity line, every DSH tool, its
 * description, and the other prompt sections untouched.
 *
 * The behavior change rides on the persona text alone. The earlier Claude port
 * shadowed twelve DSH tool descriptions with copied text, which desynchronized
 * from the host and broke glob/grep result spillover; this package keeps the
 * official descriptions, so a DSH upgrade cannot desynchronize a copy that does
 * not exist.
 *
 * `complete` stays false on purpose: a complete section would suppress every
 * other section, including DSH-only capabilities this preset still wants.
 * @module dsh-agent-preset-claude
 */

import { CLAUDE_PROMPT } from './prompt-text.js';

/** Cordis plugin name. */
export const name = 'claude-prompt';

/** The prompt registry this row contributes to. */
export const inject = ['systemPrompt'];

/**
 * Register the Claude prompt sections.
 * @param ctx - an agent-scope context owned by the selected preset revision.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'deployment:persona-prefix',
    order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'),
    // Literal prose: the text is shipped verbatim, so no {{variable}} scanning.
    text: CLAUDE_PROMPT,
    interpolate: false,
  }), 'claude-prompt.persona()');
}
