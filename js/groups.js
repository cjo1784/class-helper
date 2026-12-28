// 모둠 편성: 번호를 섞은 뒤 한 명씩 돌아가며 배정해 인원 차이를 최대 1명으로 맞춘다.
(() => {
  const $ = (id) => document.getElementById(id);

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function validate(people, count) {
    const ok = (n) => Number.isInteger(n) && n >= 1 && n <= 200;
    if (!ok(people) || !ok(count)) return '인원과 모둠 수는 1부터 200까지의 정수로 입력하세요.';
    if (count > people) return '모둠 수가 인원보다 많을 수 없어요.';
    return '';
  }

  function card(numbers, index) {
    const box = document.createElement('div');
    box.className = 'group';
    const title = document.createElement('h2');
    const size = document.createElement('small');
    size.textContent = `${numbers.length}명`;
    title.append(`${index + 1}모둠 `, size);
    const list = document.createElement('ul');
    for (const n of numbers) {
      const li = document.createElement('li');
      li.textContent = n;
      list.append(li);
    }
    box.append(title, list);
    return box;
  }

  $('groups-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const people = $('groups-people').valueAsNumber;
    const count = $('groups-count').valueAsNumber;
    const error = validate(people, count);
    $('groups-message').textContent = error;
    if (error) return;

    const groups = Array.from({ length: count }, () => []);
    shuffle(Array.from({ length: people }, (_, i) => i + 1))
      .forEach((n, i) => groups[i % count].push(n));
    groups.forEach((g) => g.sort((a, b) => a - b));
    $('groups-result').replaceChildren(...groups.map(card));
  });
})();
