import json

CONTRACT = "contracts/email_assistant.py"

RULES = (
    "Always be warm and professional. Offer a 30-day refund on any order. "
    "Route partnership requests to the business development team. "
    "Never promise delivery dates."
)


def _deploy(direct_deploy, direct_vm, direct_owner):
    direct_vm.sender = direct_owner
    return direct_deploy(CONTRACT, "Prisma Studio", RULES)


def test_initial_state(direct_vm, direct_deploy, direct_owner):
    c = _deploy(direct_deploy, direct_vm, direct_owner)
    assert c.get_business_name() == "Prisma Studio"
    assert c.get_business_rules() == RULES
    assert c.get_count() == 0
    assert "sales_inquiry" in c.get_categories()
    assert c.get_latest() == ""


def test_only_owner_can_set_rules(direct_vm, direct_deploy, direct_owner, direct_bob):
    c = _deploy(direct_deploy, direct_vm, direct_owner)
    direct_vm.sender = direct_bob
    with direct_vm.expect_revert("only owner"):
        c.set_business_rules("hacked")

    direct_vm.sender = direct_owner
    c.set_business_rules("new rules")
    assert c.get_business_rules() == "new rules"


def test_draft_reply_records_decision(direct_vm, direct_deploy, direct_owner):
    c = _deploy(direct_deploy, direct_vm, direct_owner)
    direct_vm.mock_llm(
        r".*email assistant.*",
        json.dumps(
            {
                "category": "refund_request",
                "priority": "high",
                "reply": "Hi, we're happy to process your 30-day refund right away.",
                "reasoning": "Customer wants money back within policy window.",
            }
        ),
    )

    c.draft_reply("Refund please", "I want my money back for order #123.")

    assert c.get_count() == 1
    latest = json.loads(c.get_latest())
    assert latest["category"] == "refund_request"
    assert latest["priority"] == "high"
    assert "refund" in latest["reply"].lower()


def test_category_and_priority_are_clamped(direct_vm, direct_deploy, direct_owner):
    c = _deploy(direct_deploy, direct_vm, direct_owner)
    # LLM returns loose / out-of-vocab values that must be normalized.
    direct_vm.mock_llm(
        r".*email assistant.*",
        json.dumps(
            {
                "category": "Sales",
                "priority": "SUPER-URGENT",
                "reply": "Thanks for your interest, here is a quote.",
                "reasoning": "prospect",
            }
        ),
    )

    c.draft_reply("Quote", "How much for a brand film?")
    latest = json.loads(c.get_latest())
    assert latest["category"] == "sales_inquiry"
    # unknown priority falls back to normal
    assert latest["priority"] == "normal"


def test_history_limit(direct_vm, direct_deploy, direct_owner):
    c = _deploy(direct_deploy, direct_vm, direct_owner)
    direct_vm.mock_llm(
        r".*email assistant.*",
        json.dumps(
            {
                "category": "support_ticket",
                "priority": "normal",
                "reply": "Thanks for reaching out, our team will help.",
                "reasoning": "support",
            }
        ),
    )
    for i in range(3):
        c.draft_reply(f"subject {i}", f"body {i}")

    assert c.get_count() == 3
    assert len(c.get_history(2)) == 2
    assert len(c.get_history(0)) == 3
