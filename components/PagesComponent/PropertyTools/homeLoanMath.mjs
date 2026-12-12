export function calculateLoan(price,down,rate,years){
 if (![price,down,rate,years].every(Number.isFinite)||price<=0||price>1e12||down<0||down>=100||rate<0||rate>100||!Number.isInteger(years)||years<1||years>30) return null;
 const deposit=price*down/100, principal=price-deposit, n=years*12, r=rate/1200;
 const monthly=r===0?principal/n:principal*r/(-Math.expm1(-n*Math.log1p(r)));
 const total=monthly*n; return {deposit,principal,monthly,total,interest:Math.max(0,total-principal),overall:total+deposit};
}
