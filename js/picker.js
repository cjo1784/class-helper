// 발표자 뽑기: 범위 안에서 아직 뽑히지 않은 번호를 무작위로 1명 뽑는다.
(() => {
  const $ = (id) => document.getElementById(id);
  const result = $('picker-result');
  const message = $('picker-message');
  const draw = $('picker-draw');
  const inputs = [$('picker-from'), $('picker-to')];
  const ROLL_MS = 2000; // 번호가 바뀌는 효과의 길이
  let picked = [];
  let rollTimer = null; // 번호가 바뀌는 동안에만 값이 있다

  // 범위가 올바르지 않으면 error에 이유를 담아 돌려준다.
  function readRange() {
    const from = $('picker-from').valueAsNumber;
    const to = $('picker-to').valueAsNumber;
    const ok = (n) => Number.isInteger(n) && n >= 1 && n <= 999;
    if (!ok(from) || !ok(to)) return { error: '번호는 1부터 999까지의 정수로 입력하세요.' };
    if (from > to) return { error: '시작 번호가 끝 번호보다 클 수 없어요.' };
    return { from, to };
  }

  function remaining({ from, to }) {
    const left = [];
    for (let n = from; n <= to; n++) if (!picked.includes(n)) left.push(n);
    return left;
  }

  function showResult(text, isNotice) {
    result.textContent = text;
    result.classList.toggle('notice', isNotice);
    result.classList.remove('pop');
    void result.offsetWidth; // 애니메이션을 처음부터 다시 재생
    result.classList.add('pop');
  }

  // 번호가 바뀌는 동안에는 다시 뽑거나 범위를 바꿀 수 없게 한다.
  function setRolling(on) {
    draw.setAttribute('aria-disabled', String(on));
    inputs.forEach((input) => { input.readOnly = on; });
    result.classList.toggle('rolling', on);
    // 화면 낭독기는 바뀌는 번호는 건너뛰고 최종 번호만 읽는다
    result.setAttribute('aria-live', on ? 'off' : 'polite');
  }

  // 범위 안의 번호를 빠르게 바꿔 보여주다가 점점 느려진 뒤 done을 부른다.
  function roll({ from, to }, done) {
    const start = performance.now();
    // 움직임 줄이기를 켠 기기에서는 천천히 바꾼다
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = null;

    function step() {
      const elapsed = performance.now() - start;
      if (elapsed >= ROLL_MS) {
        rollTimer = null;
        setRolling(false);
        done();
        return;
      }
      let n;
      do n = from + Math.floor(Math.random() * (to - from + 1));
      while (n === shown);
      shown = n;
      result.textContent = `${n}번`;
      const delay = calm ? 500 : 50 + 200 * (elapsed / ROLL_MS) ** 3;
      rollTimer = setTimeout(step, Math.min(delay, ROLL_MS - elapsed));
    }

    result.classList.remove('notice', 'pop');
    setRolling(true);
    step();
  }

  function render() {
    const range = readRange();
    message.textContent = range.error || '';
    $('picker-left').textContent = range.error ? '' : `(${remaining(range).length}명 남음)`;
    $('picker-list').replaceChildren(...picked.map((n) => {
      const li = document.createElement('li');
      li.textContent = n;
      return li;
    }));
  }

  $('picker-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (rollTimer !== null) return;
    const range = readRange();
    if (!range.error) {
      const left = remaining(range);
      if (left.length === 0) {
        showResult('모두 뽑았어요!', true);
      } else {
        const n = left[Math.floor(Math.random() * left.length)];
        const finish = () => {
          picked.push(n);
          showResult(`${n}번`, false);
          render();
        };
        // 범위에 번호가 하나뿐이면 바꿔 보여줄 번호가 없으므로 바로 발표
        if (range.from === range.to) finish();
        else roll(range, finish);
      }
    }
    render();
  });

  $('picker-reset').addEventListener('click', () => {
    clearTimeout(rollTimer);
    rollTimer = null;
    setRolling(false);
    picked = [];
    showResult('?', false);
    render();
  });

  inputs.forEach((input) => input.addEventListener('input', render));
  render();
})();
