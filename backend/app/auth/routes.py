from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Organization, User
from app.auth.schemas import RegisterRequest, LoginRequest, TokenPair
from app.auth.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.auth.security import decode_token


router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/register", response_model=TokenPair)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenPair:
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    org = Organization(name=payload.org_name, nit=payload.org_nit)
    db.add(org)
    db.flush()

    user = User(org_id=org.id, email=payload.email, hashed_password=hash_password(payload.password), role="admin")
    db.add(user)
    db.commit()

    access = create_access_token(str(user.id), {"org_id": str(org.id), "role": user.role})
    refresh = create_refresh_token(str(user.id))
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/login", response_model=TokenPair)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenPair:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    access = create_access_token(str(user.id), {"org_id": str(user.org_id), "role": user.role})
    refresh = create_refresh_token(str(user.id))
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/refresh", response_model=TokenPair)
def refresh(refresh_token: str) -> TokenPair:
    data = decode_token(refresh_token)
    if data.get("typ") != "refresh":
        raise HTTPException(status_code=400, detail="Invalid token type")
    subject = str(data["sub"])  # user id
    access = create_access_token(subject)
    new_refresh = create_refresh_token(subject)
    return TokenPair(access_token=access, refresh_token=new_refresh)


@router.post("/logout")
def logout() -> dict[str, str]:
    # Stateless JWT: client discards tokens; blacklist can be added later
    return {"status": "ok"}


@router.get("/me")
def me() -> dict[str, str]:
    # Placeholder; in a real app, extract from Authorization header and lookup user
    return {"status": "ok"}


