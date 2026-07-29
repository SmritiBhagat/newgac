# Auth Testing Playbook — IT Asset Management

Bearer-token based JWT auth (no cookies).

## Credentials
- Admin: bhagat.smriti@gmail.com / Admin@2026 (seeded on startup)

## Endpoints
- POST /api/auth/register  { email, password, name }
- POST /api/auth/login     { email, password } → { token, user }
- GET  /api/auth/me        header: Authorization: Bearer <token>

## Quick curl test
```
API=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d= -f2)
TOKEN=$(curl -s -X POST "$API/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"bhagat.smriti@gmail.com","password":"Admin@2026"}' \
  | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
curl -s "$API/api/auth/me" -H "Authorization: Bearer $TOKEN"
```

## Verify seed & indexes
```
mongosh
use asset_management_db
db.users.find({role:"admin"}).pretty()
db.categories.countDocuments()   # should be ≥12
```
