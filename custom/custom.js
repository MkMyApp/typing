'use strict';

/* ==========================================================================
   custom.js - エディタ・教材作成・テキスト加工用スクリプト
   ※ タイピング実行コアは typing.js 側に依存
   ========================================================================== */
// --- 設定を初期値に戻す関数 ---
function resetSettings() {
  const titleInput = document.getElementById("TITLE_MSG");
  const startInput = document.getElementById("START_MSG");
  const inputMsgInput = document.getElementById("INPUT_MSG");
  const randomInput = document.getElementById("RANDOM");
  const widthInput = document.getElementById("WIDTH");
  const imeInput = document.getElementById("IME");

  if (titleInput) titleInput.value = "問題タイトル";
  if (startInput) startInput.value = "Enter⏎";
  if (inputMsgInput) inputMsgInput.value = "英数 かな 確認";
  if (randomInput) randomInput.value = 0;
  if (widthInput) widthInput.value = "25ch";
  if (imeInput) imeInput.value = "ON";
}

function saveToLocalStorage() {
	const textVal = document.getElementById("monData")?.value || "";
	const configData = {
		TITLE_MSG: document.getElementById("TITLE_MSG")?.value || "",
		START_MSG: document.getElementById("START_MSG")?.value || "",
		INPUT_MSG: document.getElementById("INPUT_MSG")?.value || "",
		IME: document.getElementById("IME")?.value || "",
		RANDOM: document.getElementById("RANDOM")?.value || "",
		WIDTH: document.getElementById("WIDTH")?.value || "",
		TXTDATA: textVal // 大文字の TXTDATA キーで保存
	};

	const storageKey = "TypingConfig";

	try {
		localStorage.setItem(storageKey, JSON.stringify(configData));
	} catch (e) {
		alert("保存に失敗しました。");
	}
}

function openEdit() {
	saveToLocalStorage();
	window.open('../mondai/edit/edit.html', '_blank');
}

function loadFromLocalStorage() {
	const storageKey = "TypingConfig";
	let savedConfig = {};

	try {
		const savedStr = localStorage.getItem(storageKey);
		if (savedStr) {
			savedConfig = JSON.parse(savedStr);
		} else {
			alert("保存されたデータが見つかりません。");
			return;
		}
	} catch (e) {
		console.error("設定データの読み込みに失敗しました", e);
		return;
	}

	if (savedConfig.TITLE_MSG !== undefined) document.getElementById("TITLE_MSG").value = savedConfig.TITLE_MSG;
	if (savedConfig.START_MSG !== undefined) document.getElementById("START_MSG").value = savedConfig.START_MSG;
	if (savedConfig.INPUT_MSG !== undefined) document.getElementById("INPUT_MSG").value = savedConfig.INPUT_MSG;
	if (savedConfig.IME !== undefined) document.getElementById("IME").value = savedConfig.IME;
	if (savedConfig.RANDOM !== undefined) document.getElementById("RANDOM").value = savedConfig.RANDOM;
	if (savedConfig.WIDTH !== undefined) document.getElementById("WIDTH").value = savedConfig.WIDTH;
	
	// TXTDATA のみから取得する
	const textData = savedConfig.TXTDATA !== undefined ? savedConfig.TXTDATA : "";

	// 1. 編集用（#monData）に反映
	document.getElementById("monData").value = textData;
	
	// 2. typing.js 用データ（#txtdata）にも反映
	const txtdataEl = document.getElementById("txtdata");
	if (txtdataEl) {
		txtdataEl.value = textData;
	}

	if (typeof updateSettings === 'function') {
		updateSettings();
	}
}

// --- 外部ファイル読み込み (File System Access API) ---
async function loadText() {
  try {
    const [handle] = await window.showOpenFilePicker({
      types: [{
        description: "Text Files",
        accept: { "text/plain": [".txt"] }
      }]
    });

    const file = await handle.getFile();
    const text = await file.text();

    document.getElementById("monData").value = text;
  } catch (e) {
    console.log("ファイル読み込みがキャンセルされました", e);
  }
}

// --- 単体テキスト保存 ---
async function saveText() {
  let currentFileName = "temp.txt";
  const text = document.getElementById("monData").value;

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: currentFileName,
      types: [{
        description: "Text Files",
        accept: { "text/plain": [".txt"] }
      }]
    });

    const writable = await handle.createWritable();
    await writable.write(text);
    await writable.close();
  } catch (e) {
    console.log("保存がキャンセルされました", e);
  }
}

// --- テキスト置換・変換ツール群 ---
function replaceText() {
  const fromStr = document.getElementById('fromChars').value;
  const toStr = document.getElementById('toChars').value;
  const textArea = document.getElementById('monData');

  if (fromStr === '') return;
  textArea.value = textArea.value.replaceAll(fromStr, toStr);
}

function convert() {
  const fromStr = document.getElementById('fromChars').value;
  const toStr = document.getElementById('toChars').value;

  if (fromStr.length !== toStr.length) return;

  const map = {};
  for (let i = 0; i < fromStr.length; i++) {
    map[fromStr[i]] = toStr[i];
  }

  const input = document.getElementById('monData').value;
  const output = input.split('').map(char => map[char] || char).join('');
  document.getElementById('monData').value = output;
}

function getSelectedSeparator() {
  const selectedRadio = document.querySelector('input[name="sepchr"]:checked');
  if (!selectedRadio) return " ";

  let val = selectedRadio.value;
  if (val === '\\t' || val === '\t') {
    return '\t';
  }
  return val;
}

function repText() {
  const textArea = document.getElementById('monData');
  const text = textArea.value;
  if (!text) return;

  const separator = getSelectedSeparator();
  const escapedSep = separator.replace(/([.*+?^${}()|[\]\\])/g, '\\$1');
  const regex = new RegExp(escapedSep, 'g');

  const replacedText = text
    .replace(regex, '\n')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n');

  textArea.value = replacedText;
}

function catText() {
  const textArea = document.getElementById('monData');
  const text = textArea.value;
  if (!text) return;

  const separator = getSelectedSeparator();
  const lines = text.split(/\r?\n/);
  const replacedText = lines
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join(separator);

  textArea.value = replacedText;
}

function BSText() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;

  const text = textArea.value;
  if (!text) return;

  const separator = getSelectedSeparator();
  const escapedSep = separator.replace(/([.*+?^${}()|[\]\\])/g, '\\$1');
  const regex = new RegExp('^.*?' + escapedSep);

  textArea.value = text
    .split(/\r?\n/)
    .map(line => (regex.test(line) ? line.replace(regex, '') : line))
    .join('\n');
}

function delText() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;

  const text = textArea.value;
  if (!text) return;

  const separator = getSelectedSeparator();
  const escapedSep = separator.replace(/([.*+?^${}()|[\]\\])/g, '\\$1');
  const regex = new RegExp(escapedSep + '.*', 'g');

  textArea.value = text.replace(regex, '');
}

function toUpperText() {
  const textArea = document.getElementById('monData');
  textArea.value = textArea.value.toUpperCase();
}

function toLowerText() {
  const textArea = document.getElementById('monData');
  textArea.value = textArea.value.toLowerCase();
}

function zenSpc() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;
  textArea.value = textArea.value.replace(/\x20/g, '\u3000');
}

function hanSpc() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;
  textArea.value = textArea.value.replace(/\u3000/g, ' ');
}

function zenkaku() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;

  textArea.value = textArea.value.replace(/[^\r\n]/g, (char) => {
    const code = char.charCodeAt(0);
    if (code >= 0x30a0 && code <= 0x30ff) return char;
    if (code >= 0x0020 && code <= 0x007e) {
      if (code === 0x0020) return '\u3000';
      return String.fromCharCode(code + 0xfee0);
    }
    return char;
  });
}

function hankaku() {
  const textArea = document.getElementById('monData');
  if (!textArea) return;

  textArea.value = textArea.value.replace(/[^\r\n]/g, (char) => {
    const code = char.charCodeAt(0);
    if (code === 0x3000) return ' ';
    if (code >= 0x30a0 && code <= 0x30ff) return char;
    if (code >= 0xff01 && code <= 0xff5e) {
      return String.fromCharCode(code - 0xfee0);
    }
    return char;
  });
}

function dedupeLines() {
  const textarea = document.getElementById("monData");
  const lines = textarea.value.replace(/\r\n/g, '\n').split('\n');
  const seen = new Set();
  const result = [];

  for (const line of lines) {
    if (line.trim() === '' || !seen.has(line)) {
      result.push(line);
      seen.add(line);
    }
  }
  textarea.value = result.join('\n');
}

function removeEmptyLines() {
  const textarea = document.getElementById("monData");
  if (!textarea) return;

  const normalized = textarea.value
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  const result = normalized
    .split("\n")
    .filter(line => line.replace(/[\s\u3000\u200B-\u200D\uFEFF]/g, "") !== "");

  textarea.value = result.join("\n");
}

function sortByLength() {
  const el = document.getElementById('monData');
  const lines = el.value.split('\n').filter(line => line.trim() !== '');
  lines.sort((a, b) => a.length - b.length);
  el.value = lines.join('\n');
}

function sortByCode() {
  const el = document.getElementById('monData');
  if (!el) return;

  const lines = el.value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter(line => line.trim() !== '');

  lines.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  el.value = lines.join('\n');
}

function trimText() {
  const el = document.getElementById('monData');
  let text = el.value;
  text = text.replace(/^[ \t\u3000]+/gm, "");
  text = text.replace(/[ \t\u3000]+$/gm, "");
  el.value = text.trim();
}

function setFont() {
  const dataEl = document.getElementById("monData");
  const widthEl = document.getElementById("WIDTH");
  if (dataEl.style.fontSize === 'var(--line-font-size)') {
    dataEl.style.fontSize = '20px';
    dataEl.style.width = '52ch';
  } else {
    dataEl.style.fontSize = 'var(--line-font-size)';
    dataEl.style.width = widthEl.value;
  }
}

function getValidLineCount(textareaId = "monData") {
  const text = document.getElementById(textareaId)?.value || "";
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter(line => line.trim() !== "")
    .length;
}

function countLines() {
  const randomInput = document.getElementById("RANDOM");
  if (randomInput) {
    randomInput.value = getValidLineCount("monData");
  }
}

function countMonDataLines() {
  const countInput = document.getElementById("lineCount");
  if (countInput) {
    countInput.value = getValidLineCount("monData");
  }
}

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

function setMaxLength() {
  const monData = document.getElementById("monData").value;
  const lines = monData.split('\n');
  let maxLen = 0;

  lines.forEach(line => {
    const currentLen = getByteLength(line);
    if (currentLen > maxLen) {
      maxLen = currentLen;
    }
  });

  const resultWidth = (maxLen + 5) + "ch";
  document.getElementById("WIDTH").value = resultWidth;
}

function updateSettings() {
  TITLE_MSG = document.getElementById("TITLE_MSG").value;
  START_MSG = document.getElementById("START_MSG").value;
  INPUT_MSG = document.getElementById("INPUT_MSG").value;
  RANDOM    = Number(document.getElementById("RANDOM").value);
  WIDTH     = document.getElementById("WIDTH").value;
  IME       = document.getElementById("IME").value;
  
  // テキストデータを問題用エリアにコピー
  document.getElementById("txtdata").value = document.getElementById("monData").value;

  // CSS変数に文字幅を反映
  document.documentElement.style.setProperty('--line-width', WIDTH);

  // typing.js の init() を実行して再読み込み
  if (typeof init === 'function') { init(); }
  if (typeof typeStarted !== 'undefined') { typeStarted = false; }
  
  const editor = document.getElementById("editor");
  if (editor) editor.focus();
}

function customDivDisplay(mode) {
  const customDiv = document.getElementById("custom");
  if (customDiv) {
    customDiv.style.display = mode;
  }
}

function testPlay() {
  updateSettings();
  customDivDisplay("none");
}

function toggleTextareaHeight(id) {
  const textarea = document.getElementById(id);
  if (!textarea) return;

  const computedStyle = window.getComputedStyle(textarea);
  const currentHeight = Math.round(parseFloat(computedStyle.height));
  const minHeight = Math.round(parseFloat(computedStyle.minHeight));

  if (Math.abs(currentHeight - minHeight) <= 5) {
    textarea.style.height = 'auto';
    textarea.style.height = (textarea.scrollHeight + 20) + 'px';
  } else {
    textarea.style.height = computedStyle.minHeight;
  }
}

function clrText() {
  const textArea = document.getElementById('monData');
  textArea.value = "";
  if (typeof adjustTextareaHeight === 'function') {
    adjustTextareaHeight(id);
  }
}

async function copyText() {
  const textarea = document.getElementById('monData');
  
  try {
    await navigator.clipboard.writeText(textarea.value);
  } catch (err) {
    alert('コピーに失敗しました');
  }
}

async function pasteText() {
  const textarea = document.getElementById('monData');
	textarea.value = await navigator.clipboard.readText();
}

// --- スタンドアロン HTML 出力合成機能 ---
function composeText() {
  const titleMsg = document.getElementById('TITLE_MSG').value;
  const startMsg = document.getElementById('START_MSG').value;
  const inputMsg = document.getElementById('INPUT_MSG').value;
  const randomVal = document.getElementById('RANDOM').value;
  const widthVal = document.getElementById('WIDTH').value;
  const imeVal = document.getElementById('IME').value;

  const textArea = document.getElementById('monData');
  const textComp = document.getElementById('txtComp');

  const header = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="style.css">
<title>${titleMsg}</title>
</head>
<body>
<div id="title"></div>
<div id="result"></div>
<div id="target" class="line"></div>
<textarea id="editor" class="line" spellcheck="false"></textarea>
`;

  const configText = `<script>
const TITLE_MSG = "${titleMsg}";
const START_MSG = "${startMsg}";
const INPUT_MSG = "${inputMsg}";
const IME = "${imeVal}";
const RANDOM = "${randomVal}";
const WIDTH = "${widthVal}";
<\/script>
`;

  const scaleText = `<!-------10--------20--------30--------40-->\n`;
  const headText = `<textarea id="txtdata" hidden>\n`;
  let textVal = textArea.value;
  if (textVal.length > 0 && !textVal.endsWith('\n')) { textVal += '\n'; }
  const footText = `</textarea>\n`;

  const footer = `<script src="typing.js"><\/script>\n</body>\n</html>\n`;

  textComp.value = header + configText + scaleText + headText + textVal + footText + scaleText + footer;

  if (typeof adjustTextareaHeight === 'function') {
    adjustTextareaHeight('txtComp');
  }
}

async function saveFile() {
  const text = document.getElementById("txtComp").value;

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: "type.html",
      types: [{
        description: "Text Files",
        accept: { "text/plain": [".html"] }
      }]
    });

    const writable = await handle.createWritable();
    await writable.write(text);
    await writable.close();
  } catch (e) {
    console.log("保存がキャンセルされました", e);
  }
}

// --- ショートカットキー（F2）設定 ---
function setupF2KeyListener() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      e.stopPropagation();

      const customElem = document.getElementById('custom');
      if (customElem) {
        const isHidden = window.getComputedStyle(customElem).display === 'none';
        customDivDisplay(isHidden ? 'block' : 'none');
      }
    }
  }, true);
}

// --- 初期化イベント登録 ---
window.addEventListener('DOMContentLoaded', () => {
  // F2キーのショートカットキーを登録
  setupF2KeyListener();

	// 初期値をフォームに反映！
  resetSettings();
  updateSettings();

  // monData の表示状態と幅の設定
  const monDataArea = document.getElementById("monData");
  if (monDataArea) {
    monDataArea.style.display = "block";
  }

  // 空白等の整形
  trimText();

  if (monDataArea && monDataArea.value.trim() !== "") {
    updateSettings();
    customDivDisplay("none");
  } else {
    // 起動時はフォームに初期値を入れるだけで留める
    customDivDisplay("block");
  }

  // ドラッグ＆ドロップによるファイル読み込み
  if (monDataArea) {
    monDataArea.addEventListener("dragover", (e) => e.preventDefault());
    monDataArea.addEventListener("drop", async (e) => {
      e.preventDefault();
      const files = e.dataTransfer.files;
      if (files.length === 0) return;
      const file = files[0];

      if (!file.type.startsWith("text/") && !file.name.match(/\.(txt|html)$/)) {
        alert("テキストファイル（.txt / .html）のみ対応しています");
        return;
      }

      const text = await file.text();
      monDataArea.value = text;
    });
  }
});

// --- 選択ドロップダウン初期化 ---
function closeAllCustomSelectMenus(exceptMenu = null) {
  document.querySelectorAll('.custom-select-menu.is-open').forEach((menu) => {
    if (menu !== exceptMenu) {
      menu.classList.remove('is-open');
    }
  });
}

function setupCustomSelectMenus() {
  const rows = document.querySelectorAll('.select-row');

  rows.forEach((row) => {
    const input = row.querySelector('input[data-options]');
    const btn = row.querySelector('.select-toggle-btn');
    if (!input || !btn) return;

    let options = [];
    try {
      options = JSON.parse(input.dataset.options || '[]');
    } catch (e) {
      console.error('選択候補の解析に失敗しました:', e);
      return;
    }

    const menu = document.createElement('ul');
    menu.className = 'custom-select-menu';
    menu.setAttribute('role', 'listbox');

    options.forEach((optText) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.dataset.value = optText;
      li.textContent = optText;
      menu.appendChild(li);
    });

    row.appendChild(menu);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !menu.classList.contains('is-open');
      closeAllCustomSelectMenus(willOpen ? menu : null);
      menu.classList.toggle('is-open', willOpen);
    });

    menu.addEventListener('click', (e) => {
      const item = e.target.closest('li[data-value]');
      if (!item) return;
      input.value = item.dataset.value;
      menu.classList.remove('is-open');
      input.focus();
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.select-row')) {
      closeAllCustomSelectMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllCustomSelectMenus();
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  setupCustomSelectMenus();
});
