# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

import json

from genlayer import *

# --- Error taxonomy (validators compare error *class*, not raw text) ---
ERROR_EXPECTED = "[EXPECTED]"  # deterministic business-logic error
ERROR_LLM = "[LLM_ERROR]"  # LLM misbehaved / unparseable

# --- Fixed decision vocabularies (the consensus-critical fields) ---
CATEGORIES = (
    "sales_inquiry",
    "partnership",
    "refund_request",
    "support_ticket",
    "job_application",
    "supplier_message",
    "other",
)
PRIORITIES = ("low", "normal", "high", "urgent")


def _clamp(value: str, allowed: tuple, fallback: str) -> str:
    """Coerce an LLM string field into a fixed vocabulary so validators can agree."""
    v = str(value or "").strip().lower().replace(" ", "_").replace("-", "_")
    if v in allowed:
        return v
    # tolerate minor phrasing ("sales", "support", ...)
    for a in allowed:
        if v and (v in a or a.startswith(v)):
            return a
    return fallback


def _parse_decision(raw) -> dict:
    """Defensively parse the LLM reply into a stable, comparable structure."""
    obj = raw
    if isinstance(raw, str):
        try:
            first, last = raw.find("{"), raw.rfind("}")
            obj = json.loads(raw[first : last + 1])
        except Exception:
            raise gl.vm.UserError(f"{ERROR_LLM} unparseable decision")
    if not isinstance(obj, dict):
        raise gl.vm.UserError(f"{ERROR_LLM} decision was not an object")

    category = _clamp(obj.get("category"), CATEGORIES, "other")
    priority = _clamp(obj.get("priority"), PRIORITIES, "normal")
    reply = str(obj.get("reply", "")).strip()
    reasoning = str(obj.get("reasoning", "")).strip()[:400]
    if not reply:
        raise gl.vm.UserError(f"{ERROR_LLM} empty reply")

    return {
        "category": category,
        "priority": priority,
        "reply": reply[:2000],
        "reasoning": reasoning,
    }


class EmailAssistant(gl.Contract):
    # --- storage (typed, persisted on-chain) ---
    owner: Address
    business_name: str
    business_rules: str
    history: DynArray[str]
    count: u256

    def __init__(self, business_name: str, business_rules: str) -> None:
        self.owner = gl.message.sender_address
        self.business_name = business_name
        self.business_rules = business_rules
        self.count = 0

    # ---------------- reads (free, deterministic) ----------------

    @gl.public.view
    def get_business_name(self) -> str:
        return self.business_name

    @gl.public.view
    def get_business_rules(self) -> str:
        return self.business_rules

    @gl.public.view
    def get_count(self) -> int:
        return len(self.history)

    @gl.public.view
    def get_categories(self) -> list:
        return list(CATEGORIES)

    @gl.public.view
    def get_latest(self) -> str:
        n = len(self.history)
        return self.history[n - 1] if n else ""

    @gl.public.view
    def get_history(self, limit: int) -> list:
        n = len(self.history)
        lim = n if limit <= 0 or limit > n else limit
        return [self.history[n - lim + i] for i in range(lim)]

    # ---------------- writes ----------------

    @gl.public.write
    def set_business_rules(self, rules: str) -> None:
        if gl.message.sender_address != self.owner:
            raise gl.vm.UserError(f"{ERROR_EXPECTED} only owner can change rules")
        self.business_rules = rules

    @gl.public.write
    def draft_reply(self, subject: str, email_text: str) -> None:
        """Consensus-critical: leader drafts the best reply; validators re-run and
        must agree on the routing decision (category + priority)."""
        decision = self._decide(subject, email_text)
        record = {
            "subject": str(subject)[:200],
            "email": str(email_text)[:1500],
            "category": decision["category"],
            "priority": decision["priority"],
            "reply": decision["reply"],
            "reasoning": decision["reasoning"],
            "sender": "0x" + gl.message.sender_address.as_bytes.hex(),
        }
        self.history.append(json.dumps(record, sort_keys=True))
        self.count = len(self.history)

    # ---------------- consensus block ----------------

    def _decide(self, subject: str, email_text: str) -> dict:
        rules = self.business_rules
        biz = self.business_name

        def leader_fn() -> dict:
            prompt = (
                f"You are the email assistant for the business \"{biz}\".\n"
                f"You do NOT judge whether the email is good or bad. You decide the "
                f"single best reply to send, strictly following the business rules.\n\n"
                f"BUSINESS RULES:\n{rules}\n\n"
                f"INCOMING EMAIL SUBJECT: {subject}\n"
                f"INCOMING EMAIL BODY:\n{email_text}\n\n"
                f"Classify the email into exactly one category from this list: "
                f"{', '.join(CATEGORIES)}.\n"
                f"Assign a priority from: {', '.join(PRIORITIES)}.\n"
                f"Then write a professional, on-brand reply that follows the rules.\n\n"
                f'Respond with ONLY compact JSON: '
                f'{{"category": "<one category>", "priority": "<one priority>", '
                f'"reply": "<the reply text>", "reasoning": "<one sentence>"}}'
            )
            raw = gl.nondet.exec_prompt(prompt, response_format="json")
            return _parse_decision(raw)

        def validator_fn(leaders_res: gl.vm.Result) -> bool:
            # Leader errored -> re-run and compare error class deterministically.
            if not isinstance(leaders_res, gl.vm.Return):
                leader_msg = getattr(leaders_res, "message", "") or ""
                try:
                    leader_fn()
                    return False  # leader failed, validator succeeded -> disagree
                except gl.vm.UserError as e:
                    v_msg = getattr(e, "message", "") or str(e)
                    if v_msg.startswith(ERROR_EXPECTED) and leader_msg.startswith(
                        ERROR_EXPECTED
                    ):
                        return v_msg == leader_msg
                    return False  # LLM errors force rotation
                except Exception:
                    return False

            # Independently re-run the decision and compare the stable routing fields.
            mine = leader_fn()
            theirs = leaders_res.calldata
            if not isinstance(theirs, dict):
                return False
            return (
                mine["category"] == theirs.get("category")
                and mine["priority"] == theirs.get("priority")
            )

        return gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
