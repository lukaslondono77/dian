from app.validation.nit import validate_nit_mod11


def test_nit_valid():
    assert validate_nit_mod11('900373913-5') is True or validate_nit_mod11('9003739135') is True


def test_nit_invalid():
    assert validate_nit_mod11('123456789-0') is False


