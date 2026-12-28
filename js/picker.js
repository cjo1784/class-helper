// 발표자 뽑기: 범위 안에서 아직 뽑히지 않은 번호를 무작위로 1명 뽑는다.
(() => {
  const $ = (id) => document.getElementById(id);
  const result = $('picker-result');
  const message = $('picker-message');
  let picked = [];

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
    const range = readRange();
    if (!range.error) {
      const left = remaining(range);
      if (left.length === 0) {
        showResult('모두 뽑았어요!', true);
      } else {
        const n = left[Math.floor(Math.random() * left.length)];
        picked.push(n);
        showResult(`${n}번`, false);
      }
    }
    render();
  });

  $('picker-reset').addEventListener('click', () => {
    picked = [];
    showResult('?', false);
    render();
  });

  $('picker-from').addEventListener('input', render);
  $('picker-to').addEventListener('input', render);
  render();
})();
