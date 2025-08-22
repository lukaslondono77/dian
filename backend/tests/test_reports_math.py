from decimal import Decimal


def test_balance_math_example():
    opening_D = Decimal('100')
    period_debit = Decimal('50')
    period_credit = Decimal('30')
    closing_D = opening_D + (period_debit - period_credit)
    assert closing_D == Decimal('120')

    opening_C = Decimal('100')
    period_debit = Decimal('50')
    period_credit = Decimal('30')
    closing_C = opening_C + (period_credit - period_debit)
    assert closing_C == Decimal('80')


