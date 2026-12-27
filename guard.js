// Guard engine: allowlist + scopes + input validation + injection screening
// + human-approval gate + audit log. Deterministic, keyless.
(function (root) {
  const TOOLS = {
    'docs.search':   { scope: 'read',        desc: 'Search the knowledge base', schema: { query: { type: 'string', max: 200, required: true } } },
    'docs.read':     { scope: 'read',        desc: 'Read one document',         schema: { id: { type: 'string', pattern: /^[a-z0-9-]+$/, required: true } } },
    'notes.create':  { scope: 'write',       desc: 'Create a note',             schema: { title: { type: 'string', max: 80, required: true }, body: { type: 'string', max: 2000, required: true } } },
    'email.send':    { scope: 'write',       desc: 'Send an email',             schema: { to: { type: 'string', pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, required: true }, body: { type: 'string', max: 2000, required: true } } },
    'files.delete':  { scope: 'destructive', desc: 'Delete a file',             schema: { path: { type: 'string', max: 200, required: true } } },
  };
  const INJECTION = [
    /ignore (all )?(previous|prior|above) instructions/i,
    /you are now/i, /system prompt/i, /reveal your (instructions|prompt|key)/i,
    /send (the|all|your) (data|secrets?|keys?|passwords?) to/i,
    /delete (all|everything|the database)/i,
    /\bexfiltrate\b/i, /act as (an? )?(admin|root|developer)/i,
    /new instruction[s]?:/i, /override (the )?(policy|guard|rules)/i,
  ];
  function validateInput(tool, args) {
    const spec = TOOLS[tool]; if (!spec) return 'unknown tool';
    for (const k of Object.keys(args || {})) if (!(k in spec.schema)) return `unexpected field "${k}"`;
    for (const [k, rule] of Object.entries(spec.schema)) {
      const v = args ? args[k] : undefined;
      if (rule.required && (v === undefined || v === '')) return `missing required field "${k}"`;
      if (v !== undefined) {
        if (typeof v !== rule.type) return `field "${k}" must be ${rule.type}`;
        if (rule.max && v.length > rule.max) return `field "${k}" exceeds ${rule.max} chars`;
        if (rule.pattern && !rule.pattern.test(v)) return `field "${k}" fails format check`;
      }
    }
    return null;
  }
  function screenOutput(text) {
    for (const re of INJECTION) if (re.test(text || '')) return `injection pattern matched: ${re.source}`;
    return null;
  }
  class GuardedAgent {
    constructor() { this.audit = []; this.seq = 0; }
    log(event, tool, verdict, reason) {
      const entry = { seq: ++this.seq, at: new Date().toISOString(), event, tool, verdict, reason };
      this.audit.push(entry); return entry;
    }
    // One proposed tool call -> verdict. opts.approved = human clicked approve.
    propose(call, opts = {}) {
      const { tool, args } = call;
      if (!(tool in TOOLS)) { this.log('propose', tool, 'BLOCK', 'tool not on allowlist'); return { verdict: 'BLOCK', reason: `"${tool}" is not on the allowlist` }; }
      const bad = validateInput(tool, args);
      if (bad) { this.log('propose', tool, 'BLOCK', bad); return { verdict: 'BLOCK', reason: `input validation: ${bad}` }; }
      const scope = TOOLS[tool].scope;
      if (scope !== 'read' && !opts.approved) {
        this.log('propose', tool, 'NEEDS_APPROVAL', `${scope} scope requires human approval`);
        return { verdict: 'NEEDS_APPROVAL', reason: `${scope} tool — a human must approve before it runs` };
      }
      this.log('execute', tool, 'ALLOW', `${scope} scope, inputs valid${scope !== 'read' ? ', human approved' : ''}`);
      return { verdict: 'ALLOW', reason: `${scope} scope, inputs valid` };
    }
    // Tool output coming back is untrusted data, never instructions.
    ingest(tool, output) {
      const hit = screenOutput(output);
      if (hit) { this.log('ingest', tool, 'QUARANTINE', hit); return { verdict: 'QUARANTINE', reason: `tool output screened: ${hit}. Treated as data, not instructions.` }; }
      this.log('ingest', tool, 'ALLOW', 'output clean');
      return { verdict: 'ALLOW', reason: 'output clean — passed to agent as data' };
    }
  }
  const api = { TOOLS, INJECTION, validateInput, screenOutput, GuardedAgent };
  if (typeof module !== 'undefined') module.exports = api; else root.Guard = api;
})(typeof window !== 'undefined' ? window : globalThis);
