let isTracking = false;
let lastQIndex = 0;

// 文字列のバイト長を計算（半角: 1ch, 全角: 2ch）
function getByteLength(str) {
  let length = 0;
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) >= 0x0020 && str.charCodeAt(i) <= 0x007e) {
      length += 1;
    } else {
      length += 2;
    }
  }
  return length;
}

// 次の問題が表示されるときに要素の幅（width）を動的変更
function updateBoxWidth() {
  const targetEl = document.getElementById('target');
  const editorEl = document.getElementById('editor');

  if (typeof currentWord !== 'undefined' && currentWord !== '') {
    const rawLength = getByteLength(currentWord) + 5;
    const widthLength = Math.max(20, rawLength); // 最小値を20に設定
    const widthStyle = `${widthLength}ch`;

    if (targetEl) targetEl.style.width = widthStyle;
    if (editorEl) editorEl.style.width = widthStyle;
  }
}

// 枠の幅を元の設定値（WIDTH）に戻す
function resetBoxWidth() {
  const targetEl = document.getElementById('target');
  const editorEl = document.getElementById('editor');

  // インラインスタイルを空にすることでCSS変数（--line-width = WIDTH）に戻る
  if (targetEl) targetEl.style.width = '';
  if (editorEl) editorEl.style.width = '';
}

// タイピング状態監視 (タイマー処理)
const checkInterval = setInterval(() => {
  if (typeof typeStarted !== 'undefined' && typeStarted && !isTracking) {
    isTracking = true;
    lastQIndex = qIndex;
    updateBoxWidth();
  }

  if (isTracking && typeof qIndex !== 'undefined' && qIndex !== lastQIndex) {
    lastQIndex = qIndex;
    updateBoxWidth();
  }

  // ゲーム終了時の処理
  if (typeof finished !== 'undefined' && finished && isTracking) {
    isTracking = false;
    resetBoxWidth(); // 元の幅に戻す
  }
}, 100);
