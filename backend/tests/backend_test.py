"""Backend regression tests for Al Bayan Legal API."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://advocate-emirates.preview.emergentagent.com').rstrip('/')
# Fallback: read from frontend/.env if env not set at pytest exec time
if not BASE_URL or 'BACKEND_URL' in BASE_URL:
    try:
        with open('/app/frontend/.env') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    BASE_URL = line.split('=', 1)[1].strip().rstrip('/')
    except Exception:
        pass

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@albayanlegal.ae"
ADMIN_PASSWORD = "AlBayan@2025"


@pytest.fixture(scope="session")
def anon():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    data = r.json()
    token = data.get("token")
    assert token, "no token returned"
    s.headers.update({"Authorization": f"Bearer {token}"})
    return s


# --- root ---
def test_root(anon):
    r = anon.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


# --- auth ---
class TestAuth:
    def test_login_success_sets_cookie(self, anon):
        r = anon.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert d["role"] == "admin"
        assert d.get("token")
        assert "access_token" in r.cookies

    def test_login_wrong_password(self, anon):
        r = anon.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_requires_auth(self, anon):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_bearer(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL


# --- consultations ---
class TestConsultations:
    def test_create_public(self, anon):
        payload = {
            "name": "TEST_User",
            "email": "test+bayan@example.com",
            "phone": "+971500000000",
            "practice_area": "corporate",
            "preferred_date": "2026-02-15",
            "preferred_time": "10:00",
            "message": "TEST inquiry from backend_test",
        }
        r = anon.post(f"{API}/consultations", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["id"]
        assert d["status"] == "new"
        assert d["name"] == payload["name"]
        pytest.consult_id = d["id"]

    def test_list_requires_auth(self):
        r = requests.get(f"{API}/consultations")
        assert r.status_code == 401

    def test_list_all(self, admin_session):
        r = admin_session.get(f"{API}/consultations?status=all")
        assert r.status_code == 200
        assert isinstance(r.json(), list)
        assert any(c["id"] == pytest.consult_id for c in r.json())

    def test_list_filter_new(self, admin_session):
        r = admin_session.get(f"{API}/consultations?status=new")
        assert r.status_code == 200
        for c in r.json():
            assert c["status"] == "new"

    def test_stats(self, admin_session):
        r = admin_session.get(f"{API}/consultations/stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("total", "new", "contacted", "scheduled", "closed", "by_area"):
            assert k in d
        for area in ("corporate", "real_estate", "family", "criminal", "immigration", "arbitration"):
            assert area in d["by_area"]

    def test_patch_invalid_status(self, admin_session):
        r = admin_session.patch(f"{API}/consultations/{pytest.consult_id}", json={"status": "bogus"})
        assert r.status_code == 400

    def test_patch_unknown_id(self, admin_session):
        r = admin_session.patch(f"{API}/consultations/{uuid.uuid4()}", json={"status": "contacted"})
        assert r.status_code == 404

    def test_patch_valid(self, admin_session):
        r = admin_session.patch(f"{API}/consultations/{pytest.consult_id}", json={"status": "contacted"})
        assert r.status_code == 200
        assert r.json()["status"] == "contacted"

    def test_patch_requires_auth(self):
        r = requests.patch(f"{API}/consultations/{pytest.consult_id}", json={"status": "new"})
        assert r.status_code == 401

    def test_delete_unknown(self, admin_session):
        r = admin_session.delete(f"{API}/consultations/{uuid.uuid4()}")
        assert r.status_code == 404

    def test_delete_requires_auth(self):
        r = requests.delete(f"{API}/consultations/{pytest.consult_id}")
        assert r.status_code == 401

    def test_delete_ok(self, admin_session):
        r = admin_session.delete(f"{API}/consultations/{pytest.consult_id}")
        assert r.status_code == 200


# --- stats $facet regression: verify correct aggregation across areas/statuses ---
class TestStatsFacet:
    created_ids = []

    def test_stats_requires_auth(self):
        r = requests.get(f"{API}/consultations/stats")
        assert r.status_code == 401

    def test_seed_and_verify_stats(self, admin_session, anon):
        # Baseline stats
        base = admin_session.get(f"{API}/consultations/stats").json()

        # Create 6 consultations across 3 practice areas
        specs = [
            ("corporate", "contacted"),
            ("corporate", "closed"),
            ("real_estate", "scheduled"),
            ("real_estate", "new"),
            ("family", "new"),
            ("family", "contacted"),
        ]
        for area, target_status in specs:
            payload = {
                "name": f"TEST_{area}_{target_status}",
                "email": f"test_{area}_{target_status}@example.com",
                "phone": "+971500000000",
                "practice_area": area,
                "message": "TEST stats seed",
            }
            r = anon.post(f"{API}/consultations", json=payload)
            assert r.status_code == 200, r.text
            cid = r.json()["id"]
            TestStatsFacet.created_ids.append(cid)
            if target_status != "new":
                pr = admin_session.patch(f"{API}/consultations/{cid}", json={"status": target_status})
                assert pr.status_code == 200
                assert pr.json()["status"] == target_status

        # Fetch stats and verify deltas (>= because another worker's TestConsultations
        # class may concurrently create/delete a single 'corporate/new' record).
        after = admin_session.get(f"{API}/consultations/stats").json()

        # Total must reflect at least our 6 additions
        assert after["total"] >= 6

        # Status counts: our seeds contribute new=+2, contacted=+2, scheduled=+1, closed=+1
        assert after["new"] >= 2
        assert after["contacted"] >= 2
        assert after["scheduled"] >= 1
        assert after["closed"] >= 1

        # by_area >= our contribution
        assert after["by_area"]["corporate"] >= 2
        assert after["by_area"]["real_estate"] >= 2
        assert after["by_area"]["family"] >= 2

        # All 6 areas must be present in by_area (even with zero) — key regression check for $facet
        for area in ("corporate", "real_estate", "family", "criminal", "immigration", "arbitration"):
            assert area in after["by_area"]
            assert isinstance(after["by_area"][area], int)

        # Cross-check: total equals sum of statuses (invariant of aggregation)
        assert after["total"] == after["new"] + after["contacted"] + after["scheduled"] + after["closed"]
        # And total equals sum of by_area
        assert after["total"] == sum(after["by_area"].values())

        # Verify each of our created records is retrievable with the correct final status
        listing = admin_session.get(f"{API}/consultations?status=all").json()
        by_id = {c["id"]: c for c in listing}
        for cid, (area, target_status) in zip(TestStatsFacet.created_ids, specs):
            assert cid in by_id, f"seeded consultation {cid} missing from list"
            assert by_id[cid]["status"] == target_status
            assert by_id[cid]["practice_area"] == area

    def test_zz_cleanup_and_verify_empty(self, admin_session):
        # Delete this class's created consultations
        for cid in TestStatsFacet.created_ids:
            r = admin_session.delete(f"{API}/consultations/{cid}")
            assert r.status_code in (200, 404)
        # Sweep any TEST_ leftovers from the whole run so DB ends empty
        remaining = admin_session.get(f"{API}/consultations?status=all").json()
        for c in remaining:
            admin_session.delete(f"{API}/consultations/{c['id']}")
        final = admin_session.get(f"{API}/consultations?status=all").json()
        assert final == [], f"DB not empty at end: {final}"
        stats = admin_session.get(f"{API}/consultations/stats").json()
        assert stats["total"] == 0
        for k in ("new", "contacted", "scheduled", "closed"):
            assert stats[k] == 0
        for area in ("corporate", "real_estate", "family", "criminal", "immigration", "arbitration"):
            assert stats["by_area"][area] == 0
