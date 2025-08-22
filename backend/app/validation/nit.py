from __future__ import annotations


def validate_nit_mod11(nit: str) -> bool:
    """Validate Colombian NIT using modulo 11. Accepts NIT with optional trailing DV after '-'.

    Examples: '900123456-7', '9001234567' (where last digit is DV).
    """
    s = nit.replace(" ", "").replace(".", "").upper()
    if "-" in s:
        base, dv_str = s.split("-", 1)
    else:
        base, dv_str = s[:-1], s[-1:]
    if not base.isdigit() or not dv_str.isdigit():
        return False

    weights = [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3]
    digits = list(map(int, base))
    weights = weights[-len(digits) :]
    total = sum(d * w for d, w in zip(digits, weights))
    remainder = total % 11
    dv_calc = 0 if remainder in (0, 1) else 11 - remainder
    return dv_calc == int(dv_str)


