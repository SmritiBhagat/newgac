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
