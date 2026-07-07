// public/js/dashboard.js
// Loads and renders the summary data for the dashboard page.

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([loadCountdown(), loadSummary()]);
});

async function loadCountdown() {
  const countdownEl = document.getElementById('countdown-text');
  const flapContainer = document.getElementById('flap-container');

  try {
    const { data } = await API.get('/api/config');
    if (!data.departureDate) {
      countdownEl.textContent = 'Set your departure date to see the countdown';
      renderFlaps('—');
      return;
    }
    const departure = new Date(data.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffMs = departure - today;
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysLeft > 0) {
      countdownEl.textContent = `Until your move to ${data.destinationCity}`;
      renderFlaps(daysLeft);
    } else if (daysLeft === 0) {
      countdownEl.textContent = `Today's the day! Safe travels to ${data.destinationCity} 🎉`;
      renderFlaps('GO');
    } else {
      countdownEl.textContent = `You've been in ${data.destinationCity} for ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'}`;
      renderFlaps(Math.abs(daysLeft));
    }
  } catch (err) {
    countdownEl.textContent = 'Could not load countdown';
    renderFlaps('—');
  }

  function renderFlaps(value) {
    if (!flapContainer) return;
    const str = String(value).padStart(3, '0').slice(-3);
    flapContainer.innerHTML = str
      .split('')
      .map((ch) => `<div class="flap">${ch}</div>`)
      .join('');
  }
}

async function loadSummary() {
  try {
    const [checklistStats, shoppingStats] = await Promise.all([
      API.get('/api/checklist/stats/summary'),
      API.get('/api/shopping/stats/summary'),
    ]);

    const c = checklistStats.data;
    const s = shoppingStats.data;

    // Overall progress = weighted average of checklist completion + shopping purchase progress
    const checklistTotal = c.total || 0;
    const shoppingTotal = s.totalItems || 0;
    const combinedTotal = checklistTotal + shoppingTotal;
    const combinedDone = c.completed + s.purchasedItems;
    const overallPercent = combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0;

    document.getElementById('progress-fill').style.width = `${overallPercent}%`;
    document.getElementById('progress-percent').textContent = `${overallPercent}%`;

    document.getElementById('stat-tasks-remaining').textContent = c.remaining;
    document.getElementById('stat-shopping-remaining').textContent = s.remainingItems;
    document.getElementById('stat-estimated-cost').textContent = formatCurrency(s.totalEstimatedCost);
    document.getElementById('stat-total-spent').textContent = formatCurrency(s.totalSpent);
  } catch (err) {
    showToast('Failed to load dashboard data');
  }
}
