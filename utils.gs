function standardizeSalaryText(amount) {

  if (isNaN(amount) || amount === null || amount === "")
  {
    return ""
  }
  return `${Math.ceil(amount / 10) * 10}.00`
}

function roundToDecimal(amount, precision = 1) {
  if (isNaN(amount) || amount === null || amount === 0)
  {
    return ""
  }
  const factor = Math.pow(10, precision);
  return Math.ceil(amount * factor) / factor;
}
