// Mortgage & Monthly Payment Calculator Module for Lawanson Realty

function calculateMortgageBreakdown({
    homePrice = 1000000,
    downPaymentPercent = 20,
    interestRate = 6.5,
    loanTermYears = 30,
    propertyTaxRate = 1.2,
    hoaMonthly = 0,
    insuranceMonthly = 150
}) {
    const downPaymentAmount = (homePrice * downPaymentPercent) / 100;
    const loanAmount = Math.max(0, homePrice - downPaymentAmount);

    const monthlyInterestRate = (interestRate / 100) / 12;
    const totalPayments = loanTermYears * 12;

    let monthlyPrincipalAndInterest = 0;
    if (loanAmount > 0 && monthlyInterestRate > 0) {
        monthlyPrincipalAndInterest = loanAmount * 
            (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalPayments)) / 
            (Math.pow(1 + monthlyInterestRate, totalPayments) - 1);
    } else if (loanAmount > 0) {
        monthlyPrincipalAndInterest = loanAmount / totalPayments;
    }

    const monthlyPropertyTax = (homePrice * (propertyTaxRate / 100)) / 12;
    const monthlyHOA = parseFloat(hoaMonthly) || 0;
    const monthlyInsurance = parseFloat(insuranceMonthly) || 0;

    const totalMonthlyPayment = monthlyPrincipalAndInterest + monthlyPropertyTax + monthlyHOA + monthlyInsurance;

    return {
        homePrice: Math.round(homePrice),
        downPaymentAmount: Math.round(downPaymentAmount),
        downPaymentPercent,
        loanAmount: Math.round(loanAmount),
        monthlyPrincipalAndInterest: Math.round(monthlyPrincipalAndInterest),
        monthlyPropertyTax: Math.round(monthlyPropertyTax),
        monthlyHOA: Math.round(monthlyHOA),
        monthlyInsurance: Math.round(monthlyInsurance),
        totalMonthlyPayment: Math.round(totalMonthlyPayment)
    };
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(amount);
}
