// 전체 화면: 지원하지 않는 브라우저(예: 아이폰)에서는 버튼을 숨긴 채로 둔다.
(() => {
  const button = document.getElementById('fullscreen');
  const root = document.documentElement;
  // webkit으로 시작하는 이름은 구형 사파리용
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const enabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!enter || !exit || !enabled) return;

  const isFull = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

  // Esc 키로 나갔을 때도 버튼 글자가 맞도록 상태가 바뀔 때마다 갱신
  function render() {
    button.textContent = isFull() ? '원래 화면' : '전체 화면';
  }

  button.addEventListener('click', async () => {
    try {
      await (isFull() ? exit.call(document) : enter.call(root));
    } catch {
      // 브라우저가 거부하면 지금 화면을 그대로 유지
    }
  });
  document.addEventListener('fullscreenchange', render);
  document.addEventListener('webkitfullscreenchange', render);
  button.hidden = false;
  render();
})();
