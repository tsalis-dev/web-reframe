# Hybrid Adaptive Recovery

Model failure per action. Protect work during planning, implement safeguards, then verify the result with bounded controlled failures. One project can use several levels.

| Level | Example | Minimum behavior to consider |
| --- | --- | --- |
| Basic | Informational page | Fallback, accessible status and next step |
| Interactive | Gallery or search | Preserve visible content, current query, focus and position. Ignore stale work. |
| Persistent | Draft or import | Durable checkpoints, safe resume, per-item outcomes, version conflicts and duplicate prevention |
| Critical | Reservation, payment or publish | Atomic commit or defined compensation, durable operation identity and authoritative reconciliation |

## Decide what can repeat

- Stop when offline. Keep confirmed results and reconnect safely. For a transient failure of a repeatable operation, bound attempts and total time, use backoff and respect service wait hints. Stop on cancellation, persistent failure or expired authority. Avoid parallel retry storms.
- **Unknown commit** — lookup by stable operation ID before sending again. Reuse the original idempotency key with server-side guarantees. Gate duplicate taps and simultaneous workers. If confirmation is impossible, leave pending and offer reconciliation. A disabled button cannot guarantee exactly-once effects.
- Reauthenticate through approved means for an expired session. Verify account, scope and revision before resuming. Pause on quota or permission errors. Never expand access or delete files automatically. A version conflict requires reconciliation before overwrite.
- Isolate corrupt or unsupported items and continue independent work where allowed. Retain an actionable exception. Ask before substitution, destructive changes or publishing partial results. For coupled transactions protect consistency and stop on a failed prerequisite.

## Preserve and communicate

Choose session state for transient navigation, safe local persistence for suitable single-device drafts, and confirmed server checkpoints for durable or shared work. Minimize sensitive data and protect access. Save confirmed position, IDs, source revision, remaining items and failures. Distinguish buffered changes from confirmed saves. Never promise work survived until verified.

Use silent recovery for harmless transient issues, inline information for waiting, a warning with a choice for partial success, and a blocking dialog for unsafe continuation. Explain what happened, what survived, what remains and what the person can do. Keep diagnostics optional and redact secrets. Provide an accessible return path. Restore the experience gradually without shifting the visitor's place.

## Verify

Use fake responses, disposable copies and local fixtures. Interrupt before and after commit, retry twice, simulate reload, lost acknowledgement, low space, revoked access, a malformed item and a conflicting revision as relevant. Check the next action, order and uniqueness, retained focus and pending state. Reconcile every expected ID exactly once across success, failed and pending, plus detect unexpected IDs and duplicate side effects. Compare original data before and after. Repeat an interruption during recovery. The [Recovery Lab](toolkit.md) illustrates policies. Validate actual persistence separately.
