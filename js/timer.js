// 타이머: 끝나는 시각을 기준으로 계산해서 오래 켜 두어도 시간이 밀리지 않는다.
(() => {
  const $ = (id) => document.getElementById(id);
  const minInput = $('timer-min');
  const secInput = $('timer-sec');
  const message = $('timer-message');

  let duration = 5 * 60 * 1000; // 설정한 시간(ms), 입력이 잘못되면 0
  let left = duration;          // 남은 시간(ms)
  let endAt = 0;
  let ticker = null;            // 작동 중일 때만 값이 있다
  let finished = false;

  function format(ms) {
    const total = Math.ceil(ms / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
  }

  function render() {
    const running = ticker !== null;
    const paused = !running && !finished && left < duration;
    $('timer-display').textContent = format(left);
    $('timer-done').textContent = finished ? '시간 끝!' : '';
    $('timer-toggle').textContent = running ? '일시정지' : paused ? '계속' : '시작';
    $('timer-settings').disabled = running;
    // 다른 탭에 있어도 남은 시간을 볼 수 있게 탭에 함께 표시
    $('tab-time').textContent = finished ? '끝!' : running || paused ? format(left) : '';
    document.body.classList.toggle('time-up', finished);
  }

  function stop() {
    clearInterval(ticker);
    ticker = null;
  }

  function reset() {
    stop();
    finished = false;
    left = duration;
    render();
  }

  function tick() {
    left = Math.max(0, endAt - Date.now());
    if (left === 0) {
      stop();
      finished = true;
    }
    render();
  }

  // 빈칸은 0으로 본다. 단, 숫자가 아닌 입력은 오류로 처리한다.
  function read(input) {
    return input.value === '' && !input.validity.badInput ? 0 : input.valueAsNumber;
  }

  function applyInputs() {
    const m = read(minInput);
    const s = read(secInput);
    const ok = Number.isInteger(m) && m >= 0 && m <= 99 && Number.isInteger(s) && s >= 0 && s <= 59;
    message.textContent = ok ? '' : '분은 0~99, 초는 0~59 사이의 정수로 입력하세요.';
    duration = ok ? (m * 60 + s) * 1000 : 0;
    reset();
  }

  $('timer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (ticker !== null) {
      tick();
      stop();
      render();
      return;
    }
    if (duration === 0) {
      message.textContent ||= '시간을 1초 이상으로 입력하세요.';
      return;
    }
    if (finished) reset();
    endAt = Date.now() + left;
    ticker = setInterval(tick, 100);
    render();
  });

  $('timer-reset').addEventListener('click', reset);
  minInput.addEventListener('input', applyInputs);
  secInput.addEventListener('input', applyInputs);
  document.querySelectorAll('[data-minutes]').forEach((button) => {
    button.addEventListener('click', () => {
      minInput.value = button.dataset.minutes;
      secInput.value = 0;
      applyInputs();
    });
  });

  applyInputs();
})();
