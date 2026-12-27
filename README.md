# Guarded MCP Agent

**Live demo:** https://kmsasikumar.github.io/guarded-mcp-agent/

I built this to show how I think about tool-using agents: the model proposes, but guards decide. Every MCP-style tool call passes five checks before it runs, and every decision lands in an audit log.

## The five guards

1. **Allowlist** — only registered tools exist as far as the agent is concerned. `shell.exec` is blocked before its arguments are even read.
2. **Permission scopes** — each tool is `read`, `write`, or `destructive`.
3. **Input validation** — per-tool schemas: required fields, types, length caps, format patterns, and no unexpected fields.
4. **Human-approval gate** — write and destructive tools pause for a person to approve or reject. Rejection means the tool never runs.
5. **Injection screening** — tool output is untrusted data, never instructions. Output matching injection patterns ("ignore previous instructions", "send the secrets to…") is quarantined.

## Try it

Open the live demo and run the four scenarios: a benign research task, a write action behind the approval gate, a poisoned document trying to make the agent exfiltrate and delete, and a rogue tool call with malformed input. Watch the verdicts and the audit log.

The agent is a deterministic simulation, so the demo needs no API key and runs entirely in the browser. The guard engine (`guard.js`) is plain JavaScript with no dependencies and works the same in Node.

## Tests

```
node --test tests/guard.test.js
```

8 tests cover allowlist blocking, scope approval, input validation, injection quarantine, and audit logging.

## About me

I am K. Sasikumar Yadav, a B.Tech CSE graduate (July 2026) from Vellore Institute of Technology. I build full-stack and AI products, and I care about the unglamorous parts — validation, permissions, and logs — that make agents safe to ship.
