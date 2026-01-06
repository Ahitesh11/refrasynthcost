// This component handles the fixed costs requested but hides them from main view as per "hide rahega"
export function CostSummary() {
  const FIXED_COSTS = {
    hr: 216000,
    emi: 163500,
    asset: 1000,
  }

  return (
    <div className="sr-only" aria-hidden="true">
      {/* 
        This is technically "hidden" but kept in the DOM if you need to 
        calculate margins or totals using these values later.
      */}
      <p>HR: {FIXED_COSTS.hr}</p>
      <p>EMI: {FIXED_COSTS.emi}</p>
      <p>Asset: {FIXED_COSTS.asset}</p>
    </div>
  )
}
