import json
import hashlib
import importlib.util
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import genlayer_stub

genlayer_stub.install()

CONTRACT_PATH = os.path.join(
    os.path.dirname(__file__), "..", "contract", "milestone_verifier.py"
)
spec = importlib.util.spec_from_file_location("milestone_verifier", CONTRACT_PATH)
mv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mv)

OWNER = genlayer_stub.Address("0x1111111111111111111111111111111111111111")
OTHER = genlayer_stub.Address("0x2222222222222222222222222222222222222222")


class MilestoneVerifierTest(unittest.TestCase):
    def setUp(self):
        genlayer_stub._Message.sender_address = OWNER
        genlayer_stub._Web.page_text = "Release v1 shipped with tests passing."
        genlayer_stub._Nondet.model_reply = {"verdict": "ACCEPTED"}
        self.c = mv.MilestoneVerifier()
        # GenVM auto-initialises storage containers; mirror that locally.
        self.c.milestones = genlayer_stub.TreeMap()
        self.c.ids = genlayer_stub.DynArray()

    def create(self):
        return self.c.create_milestone(
            "Ship v1", "A public release exists and tests pass.",
            "https://example.com/release",
        )

    def test_create_and_read(self):
        mid = self.create()
        self.assertEqual(int(mid), 1)
        view = json.loads(self.c.get_milestone(mid))
        self.assertEqual(view["status"], "OPEN")
        self.assertEqual(view["verdict"], "PENDING")
        self.assertEqual(view["attempts"], 1)
        self.assertEqual(len(view["criteria_hash"]), 8)

    def test_verify_accepted_updates_state_and_stats(self):
        mid = self.create()
        self.assertEqual(self.c.verify(mid), "ACCEPTED")
        view = json.loads(self.c.get_milestone(mid))
        self.assertEqual(view["status"], "VERIFIED")
        self.assertEqual(view["verifications"], 1)
        self.assertEqual(json.loads(self.c.get_stats())["accepted"], 1)
        # Prompt must carry criteria, evidence, and the injection defence.
        prompt = genlayer_stub._Nondet.last_prompt
        self.assertIn("tests pass", prompt)
        self.assertIn("untrusted data", prompt)

    def test_verify_rejected_and_inconclusive(self):
        mid = self.create()
        genlayer_stub._Nondet.model_reply = {"verdict": "rejected"}
        self.assertEqual(self.c.verify(mid), "REJECTED")
        genlayer_stub._Nondet.model_reply = {"verdict": "INCONCLUSIVE"}
        self.assertEqual(self.c.verify(mid), "INCONCLUSIVE")
        stats = json.loads(self.c.get_stats())
        self.assertEqual((stats["rejected"], stats["inconclusive"]), (1, 1))

    def test_off_list_verdict_is_rejected(self):
        mid = self.create()
        genlayer_stub._Nondet.model_reply = {"verdict": "MAYBE"}
        with self.assertRaises(Exception):
            self.c.verify(mid)

    def test_submit_evidence_resets_verdict_and_counts_attempt(self):
        mid = self.create()
        self.c.verify(mid)
        self.c.submit_evidence(mid, "https://example.com/v2", "new build")
        view = json.loads(self.c.get_milestone(mid))
        self.assertEqual(view["verdict"], "PENDING")
        self.assertEqual(view["attempts"], 2)
        self.assertEqual(view["evidence_url"], "https://example.com/v2")

    def test_only_owner_can_submit_or_retire(self):
        mid = self.create()
        genlayer_stub._Message.sender_address = OTHER
        with self.assertRaises(Exception):
            self.c.submit_evidence(mid, "https://example.com/x", "")
        with self.assertRaises(Exception):
            self.c.retire(mid)

    def test_retired_milestone_cannot_verify(self):
        mid = self.create()
        self.c.retire(mid)
        with self.assertRaises(Exception):
            self.c.verify(mid)

    def test_url_guards(self):
        for bad in (
            "http://example.com/x",
            "https://localhost/x",
            "https://127.0.0.1/x",
            "https://192.168.1.5/x",
            "https://10.0.0.9/x",
            "https://172.16.0.4/x",
            "https://nodot/x",
        ):
            with self.assertRaises(Exception, msg=bad):
                self.c.create_milestone("t", "criteria", bad)

    def test_length_guards(self):
        with self.assertRaises(Exception):
            self.c.create_milestone("", "criteria", "https://example.com")
        with self.assertRaises(Exception):
            self.c.create_milestone("x" * 161, "criteria", "https://example.com")
        with self.assertRaises(Exception):
            self.c.create_milestone("t", "x" * 2001, "https://example.com")

    def test_unknown_milestone(self):
        with self.assertRaises(Exception):
            json.loads(self.c.get_milestone(mv.u256(99)))

    def test_pagination(self):
        for i in range(5):
            self.c.create_milestone(f"m{i}", "criteria", "https://example.com")
        self.assertEqual(json.loads(self.c.list_ids(mv.u256(0), mv.u256(2))), [1, 2])
        self.assertEqual(json.loads(self.c.list_ids(mv.u256(4), mv.u256(50))), [5])
        self.assertEqual(json.loads(self.c.get_stats())["milestones"], 5)


if __name__ == "__main__":
    unittest.main()
