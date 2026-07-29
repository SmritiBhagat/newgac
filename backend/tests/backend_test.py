"""Backend tests for IT Asset Management API - all endpoints under /api prefix."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # fallback: read frontend/.env
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "bhagat.smriti@gmail.com"
ADMIN_PASSWORD = "Admin@2026"


# ---- Fixtures ----
@pytest.fixture(scope="session")
def admin_token():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"]["role"] == "admin"
    return data["token"]


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture(scope="session")
def user_token():
    email = f"testuser_{uuid.uuid4().hex[:8]}@test.com"
    r = requests.post(f"{API}/auth/register", json={"email": email, "password": "User@2026", "name": "Test User"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["role"] == "user"
    return data["token"]


@pytest.fixture(scope="session")
def user_headers(user_token):
    return {"Authorization": f"Bearer {user_token}"}


# ---- Auth ----
class TestAuth:
    def test_admin_login(self, admin_token):
        assert admin_token

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_admin(self, admin_headers):
        r = requests.get(f"{API}/auth/me", headers=admin_headers)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL
        assert r.json()["role"] == "admin"

    def test_me_no_token(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_register_duplicate(self, admin_headers):
        r = requests.post(f"{API}/auth/register", json={"email": ADMIN_EMAIL, "password": "abcdef", "name": "x"})
        assert r.status_code == 400


# ---- Categories ----
class TestCategories:
    def test_list_seeded(self, admin_headers):
        r = requests.get(f"{API}/categories", headers=admin_headers)
        assert r.status_code == 200
        cats = r.json()
        assert len(cats) >= 12
        names = [c["name"] for c in cats]
        for expected in ["Laptop", "Monitor", "Phone", "Tablet", "Desktop"]:
            assert expected in names

    def test_admin_create(self, admin_headers):
        name = f"TEST_Cat_{uuid.uuid4().hex[:6]}"
        r = requests.post(f"{API}/categories", json={"name": name, "icon": "package"}, headers=admin_headers)
        assert r.status_code == 200
        cid = r.json()["id"]
        # cleanup
        requests.delete(f"{API}/categories/{cid}", headers=admin_headers)

    def test_user_cannot_create(self, user_headers):
        r = requests.post(f"{API}/categories", json={"name": "TEST_denied", "icon": "x"}, headers=user_headers)
        assert r.status_code == 403

    def test_no_auth(self):
        r = requests.get(f"{API}/categories")
        assert r.status_code == 401


# ---- Employees ----
class TestEmployees:
    emp_id = None

    def test_create(self, admin_headers):
        payload = {"name": "TEST_Emp", "email": f"emp_{uuid.uuid4().hex[:8]}@test.com",
                   "department": "IT", "position": "Engineer"}
        r = requests.post(f"{API}/employees", json=payload, headers=admin_headers)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["name"] == "TEST_Emp"
        assert d["email"] == payload["email"]
        TestEmployees.emp_id = d["id"]

    def test_user_cannot_create(self, user_headers):
        r = requests.post(f"{API}/employees",
                          json={"name": "x", "email": f"x_{uuid.uuid4().hex[:6]}@t.com"},
                          headers=user_headers)
        assert r.status_code == 403

    def test_list(self, admin_headers):
        r = requests.get(f"{API}/employees", headers=admin_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_update(self, admin_headers):
        assert TestEmployees.emp_id
        payload = {"name": "TEST_Emp_Updated", "email": f"emp_{uuid.uuid4().hex[:8]}@test.com",
                   "department": "HR", "position": "Manager"}
        r = requests.put(f"{API}/employees/{TestEmployees.emp_id}", json=payload, headers=admin_headers)
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Emp_Updated"

    def test_delete_unassigns(self, admin_headers):
        # create employee + asset + assign, then delete employee
        emp = requests.post(f"{API}/employees",
                            json={"name": "TEST_ToDel", "email": f"del_{uuid.uuid4().hex[:8]}@t.com"},
                            headers=admin_headers).json()
        asset = requests.post(f"{API}/assets",
                              json={"tag": f"TEST_TAG_{uuid.uuid4().hex[:6]}", "name": "TEST_Asset",
                                    "status": "available", "purchase_cost": 100},
                              headers=admin_headers).json()
        r_assign = requests.post(f"{API}/assets/{asset['id']}/assign",
                                 json={"employee_id": emp["id"]}, headers=admin_headers)
        assert r_assign.status_code == 200
        r_del = requests.delete(f"{API}/employees/{emp['id']}", headers=admin_headers)
        assert r_del.status_code == 200
        a = requests.get(f"{API}/assets/{asset['id']}", headers=admin_headers).json()
        assert a["assigned_to"] is None
        assert a["status"] == "available"
        # cleanup
        requests.delete(f"{API}/assets/{asset['id']}", headers=admin_headers)

    def test_cleanup(self, admin_headers):
        if TestEmployees.emp_id:
            requests.delete(f"{API}/employees/{TestEmployees.emp_id}", headers=admin_headers)


# ---- Assets, Assignment, Maintenance ----
class TestAssets:
    asset_id = None
    tag = None
    emp_id = None
    cat_id = None

    def test_setup(self, admin_headers):
        cats = requests.get(f"{API}/categories", headers=admin_headers).json()
        TestAssets.cat_id = next(c["id"] for c in cats if c["name"] == "Laptop")
        emp = requests.post(f"{API}/employees",
                            json={"name": "TEST_AssetEmp", "email": f"ae_{uuid.uuid4().hex[:8]}@t.com"},
                            headers=admin_headers).json()
        TestAssets.emp_id = emp["id"]

    def test_create_asset(self, admin_headers):
        TestAssets.tag = f"TEST_ASSET_{uuid.uuid4().hex[:6]}"
        payload = {"tag": TestAssets.tag, "name": "TEST_Laptop", "category_id": TestAssets.cat_id,
                   "brand": "Dell", "model": "XPS", "status": "available", "purchase_cost": 1200}
        r = requests.post(f"{API}/assets", json=payload, headers=admin_headers)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["tag"] == TestAssets.tag
        assert d["category"]["name"] == "Laptop"
        TestAssets.asset_id = d["id"]

    def test_duplicate_tag(self, admin_headers):
        r = requests.post(f"{API}/assets",
                          json={"tag": TestAssets.tag, "name": "dup"},
                          headers=admin_headers)
        assert r.status_code == 400

    def test_user_cannot_create(self, user_headers):
        r = requests.post(f"{API}/assets",
                          json={"tag": f"NOPE_{uuid.uuid4().hex[:6]}", "name": "n"},
                          headers=user_headers)
        assert r.status_code == 403

    def test_filters(self, admin_headers):
        r = requests.get(f"{API}/assets", params={"q": "TEST_Laptop"}, headers=admin_headers)
        assert r.status_code == 200
        assert any(a["id"] == TestAssets.asset_id for a in r.json())
        r = requests.get(f"{API}/assets", params={"status": "available"}, headers=admin_headers)
        assert all(a["status"] == "available" for a in r.json())
        r = requests.get(f"{API}/assets", params={"category_id": TestAssets.cat_id}, headers=admin_headers)
        assert all(a["category_id"] == TestAssets.cat_id for a in r.json())

    def test_assign(self, admin_headers):
        r = requests.post(f"{API}/assets/{TestAssets.asset_id}/assign",
                          json={"employee_id": TestAssets.emp_id}, headers=admin_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["status"] == "assigned"
        assert d["assigned_to"] == TestAssets.emp_id

    def test_checkin(self, admin_headers):
        r = requests.post(f"{API}/assets/{TestAssets.asset_id}/checkin", headers=admin_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["status"] == "available"
        assert d["assigned_to"] is None

    def test_cannot_assign_retired(self, admin_headers):
        # update to retired
        upd = {"tag": TestAssets.tag, "name": "TEST_Laptop", "category_id": TestAssets.cat_id,
               "status": "retired", "purchase_cost": 1200}
        r = requests.put(f"{API}/assets/{TestAssets.asset_id}", json=upd, headers=admin_headers)
        assert r.status_code == 200
        r2 = requests.post(f"{API}/assets/{TestAssets.asset_id}/assign",
                           json={"employee_id": TestAssets.emp_id}, headers=admin_headers)
        assert r2.status_code == 400
        # revert
        upd["status"] = "available"
        requests.put(f"{API}/assets/{TestAssets.asset_id}", json=upd, headers=admin_headers)

    def test_maintenance(self, admin_headers):
        r = requests.post(f"{API}/assets/{TestAssets.asset_id}/maintenance",
                          json={"type": "repair", "description": "TEST_fix", "cost": 50},
                          headers=admin_headers)
        assert r.status_code == 200
        r2 = requests.get(f"{API}/assets/{TestAssets.asset_id}/maintenance", headers=admin_headers)
        assert r2.status_code == 200
        entries = r2.json()
        assert len(entries) >= 1
        assert entries[0]["description"] == "TEST_fix"

    def test_update(self, admin_headers):
        upd = {"tag": TestAssets.tag, "name": "TEST_Laptop_Updated", "category_id": TestAssets.cat_id,
               "status": "available", "purchase_cost": 1500}
        r = requests.put(f"{API}/assets/{TestAssets.asset_id}", json=upd, headers=admin_headers)
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Laptop_Updated"

    def test_delete_removes_maintenance(self, admin_headers):
        r = requests.delete(f"{API}/assets/{TestAssets.asset_id}", headers=admin_headers)
        assert r.status_code == 200
        r2 = requests.get(f"{API}/assets/{TestAssets.asset_id}", headers=admin_headers)
        assert r2.status_code == 404
        r3 = requests.get(f"{API}/assets/{TestAssets.asset_id}/maintenance", headers=admin_headers)
        assert r3.status_code == 200
        assert r3.json() == []

    def test_cleanup(self, admin_headers):
        if TestAssets.emp_id:
            requests.delete(f"{API}/employees/{TestAssets.emp_id}", headers=admin_headers)


# ---- Dashboard / Activities ----
class TestDashboard:
    def test_stats(self, admin_headers):
        r = requests.get(f"{API}/dashboard/stats", headers=admin_headers)
        assert r.status_code == 200
        d = r.json()
        for key in ["total_assets", "by_status", "by_category", "total_value", "employees", "recent_activity"]:
            assert key in d
        for st in ["available", "assigned", "in_repair", "retired"]:
            assert st in d["by_status"]
        assert isinstance(d["recent_activity"], list)
        assert len(d["recent_activity"]) <= 10

    def test_activities(self, admin_headers):
        r = requests.get(f"{API}/activities", headers=admin_headers)
        assert r.status_code == 200
        acts = r.json()
        assert isinstance(acts, list)
        # at minimum, prior tests created activity
        actions = {a["action"] for a in acts}
        # We expect these to have occurred at some point
        assert actions.intersection({"created", "assigned", "checked_in", "updated", "deleted", "maintenance"})

    def test_no_auth(self):
        r = requests.get(f"{API}/dashboard/stats")
        assert r.status_code == 401
