function joinQuery(prefix = '?') {
	const queryInput = document.getElementById('query');
	const groups = document.querySelectorAll('.setval-group'); 
	let baseUrl = document.getElementById('url').value;
	const params = [];

	groups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input, .custom-textarea');
		if (!btn || !input) return;

		const key = btn.textContent.trim();
		let val = input.value;

		if (val !== '') {
			// 改行コードのみを %0A に置換
			const formattedVal = val.replace(/\r?\n/g, '%0A');
			params.push(key + '=' + formattedVal);
		}
	});

	let fullQuery = "";
	if (params.length > 0) {
		// 引数で受け取った prefix ('?' または '#') を先頭に使用する
		fullQuery = prefix + params.join('&');
	}

	if (queryInput) {
		queryInput.value = fullQuery;
	}
}

function parseQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput || !queryInput.value.trim()) return;

	let queryString = queryInput.value.trim();

	if (queryString.startsWith('?') || queryString.startsWith('#') || queryString.startsWith('&')) {
		queryString = queryString.substring(1);
	}

	const paramPairs = queryString.split('&');
	const queryMap = {};

	paramPairs.forEach(pair => {
		if (!pair) return;
		const equalIndex = pair.indexOf('=');
		if (equalIndex !== -1) {
			const key = pair.substring(0, equalIndex);
			const val = pair.substring(equalIndex + 1);
			
			// %0A（および %0a）を改行コード \n に置換して保持
			queryMap[key] = val.replace(/%0a/gi, '\n');
		} else {
			queryMap[pair] = '';
		}
	});

	const groups = document.querySelectorAll('.setval-group');
	groups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input, .custom-textarea');
		if (!btn || !input) return;

		const key = btn.textContent.trim();

		if (key === 'query') return;

		if (Object.prototype.hasOwnProperty.call(queryMap, key)) {
			input.value = queryMap[key];
		}
	});
}

// .txt ファイルを読み込んで query にセットする関数
function loadQuery() {
	const fileInput = document.createElement('input');
	fileInput.type = 'file';
	fileInput.accept = '.txt';

	fileInput.onchange = (e) => {
		const file = e.target.files[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (event) => {
			const queryInput = document.getElementById('query');
			if (queryInput) {
				queryInput.value = event.target.result;
			}
		};
		reader.readAsText(file);
	};

	fileInput.click();
}

// クエリ文字列をクリア
function clearQuery() {
	const queryInput = document.getElementById('query');
	if (queryInput) {
			queryInput.value = "";
	}
}

// 安全にデコードを行う補助関数
function safeDecode(str) {
	try {
		return decodeURIComponent(str);
	} catch (e) {
		try {
			return decodeURI(str);
		} catch (err) {
			// 例外時は unescape でデコード（非常用）
			return unescape(str);
		}
	}
}

// queryに入力されているエンコード済み文字列をデコードして、queryに書き戻す関数
function decodeQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput || !queryInput.value.trim()) return;

	let queryString = queryInput.value.trim();

	// '?' が含まれている場合、'?' より前のドメインやパスを削除する
	const questionMarkIndex = queryString.indexOf('?');
	if (questionMarkIndex !== -1) {
		queryString = queryString.substring(questionMarkIndex);
	}

	// '&' で各パラメータに分割
	const parts = queryString.split('&');

	const decodedParts = parts.map(part => {
		const equalIndex = part.indexOf('=');
		if (equalIndex === -1) {
			// '=' が含まれない部分（例: 先頭の '?t' など）
			return safeDecode(part);
		}

		const key = part.substring(0, equalIndex);
		const val = part.substring(equalIndex + 1);

		// 値（val）部分のみを安全にデコードして結合
		return key + '=' + safeDecode(val);
	});

	// デコード済みの文字列を結合して query に書き戻す
	queryInput.value = decodedParts.join('&');
}

// query の内容を ファイル選択ダイアログを表示して保存する関数
async function saveQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput) return;

	// id="title" から値を取得（空の場合は 'query' をデフォルトにする）
	const titleInput = document.getElementById('title');
	let defaultName = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : 'query';

	// 末尾に .txt が付いていなければ追加
	if (!defaultName.endsWith('.txt')) {
		defaultName += '.txt';
	}

	const content = queryInput.value;

	// FileSystem Access API (showSaveFilePicker) が使える場合
	if ('showSaveFilePicker' in window) {
		try {
			const handle = await window.showSaveFilePicker({
				suggestedName: defaultName,
				types: [{
					description: 'Text Files',
					accept: {
						'text/plain': ['.txt'],
					},
				}],
			});
			const writable = await handle.createWritable();
			await writable.write(content);
			await writable.close();
		} catch (err) {
			if (err.name !== 'AbortError') {
				console.error('保存処理中にエラーが発生しました:', err);
			}
		}
	} else {
		// 未対応環境用のフォールバック（プロンプト表示）
		let fileName = prompt('保存するファイル名を入力してください:', defaultName);
		if (fileName === null) return;

		fileName = fileName.trim() || 'query';
		if (!fileName.endsWith('.txt')) {
			fileName += '.txt';
		}

		const blob = new Blob([content], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);

		const a = document.createElement('a');
		a.href = url;
		a.download = fileName;
		document.body.appendChild(a);
		a.click();

		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}
}

async function copyText() {
  const textarea = document.getElementById('query');
  
  try {
    await navigator.clipboard.writeText(textarea.value);
    //alert('copy');
  } catch (err) {
    alert('コピーに失敗しました');
  }
}

function openDL() {
    // dl.html を新しいタブで開く
    window.open('dl.html', '_blank');
}

function openClear() {
    // clear.html を新しいタブで開く
    window.open('clear.html', '_blank');
}

function onlyURL(){
    const urlInput = document.getElementById('url');
    const finalUrl = urlInput.value;
    window.open(finalUrl, '_blank');
}

function openURL(){
    const urlInput = document.getElementById('url');
    const queryInput = document.getElementById('query');
    const encodedQuery = encodeURI(queryInput.value);
    const finalUrl = urlInput.value + encodedQuery;
    window.open(finalUrl, '_blank');
}

// 行数をカウントして問題数(input)に設定する関数
function countLines() {
  const txtdata = document.getElementById("txtdata").value;
  
  // 改行で分割して配列にする
  const lines = txtdata.split('\n');
  
  // 空白を除いた純粋な問題行だけを数える場合（おすすめ）
  const validLines = lines.filter(line => line.trim() !== "");

  // 問題数のinputに件数を反映
  document.getElementById("RANDOM").value = validLines.length;
}

// 文字列の半角換算での長さを返す関数（全角=2, 半角=1）
function getByteLength(str) {
  let length = 0;
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) >= 0x0020 && str.charCodeAt(i) <= 0x007e) {
      length += 1; // 半角
    } else {
      length += 2; // 全角
    }
  }
  return length;
}

// 最長行の文字数を判定して、(最長値 + 5) + "ch" をinputに代入する関数
function setMaxLength() {
  const txtdata = document.getElementById("txtdata").value;
  const lines = txtdata.split('\n');
  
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

/**
 * フォームの入力内容を直接 localStorage に保存する関数
 */
function saveToLocalStorage() {
	const groups = document.querySelectorAll('.setval-group');
	const configData = {};

	groups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input, .custom-textarea');
		if (!btn || !input) return;

		const key = btn.textContent.trim();
		const val = input.value;

		switch (key) {
			case 't':   configData.TITLE_MSG = val; break;
			case 's':   configData.START_MSG = val; break;
			case 'm':   configData.INPUT_MSG = val; break;
			case 'ime': configData.IME       = val; break;
			case 'rnd': configData.RANDOM    = val; break;
			case 'w':   configData.WIDTH     = val; break;
			case 'txt': configData.TXTDATA   = val; break;
		}
	});

	const storageKey = "TypingConfig"

	try {
		localStorage.setItem(storageKey, JSON.stringify(configData));
	} catch (e) {
		alert("保存に失敗しました。");
		return;
	}
}

// URLのクエリ（?）またはハッシュ（#）からパラメータを取得する関数
function getIndexParam(key) {
	let paramsString = "";

	if (window.location.search && window.location.search.length > 1) {
		paramsString = window.location.search.substring(1);
	} else if (window.location.hash && window.location.hash.length > 1) {
		paramsString = window.location.hash.substring(1);
	}

	if (!paramsString) return null;

	const urlParams = new URLSearchParams(paramsString);
	if (!urlParams.has(key)) return null;

	const val = urlParams.get(key);
	if (val !== null) {
		try {
			return decodeURIComponent(val);
		} catch (e) {
			return val;
		}
	}
	return null;
}

// --------------------------------------------------
// 読み込み・デコード処理の共通化と整理
// --------------------------------------------------

/**
 * 取得した値に対してデコード・改行コード復元を行う共通関数
 */
function decodeValue(rawVal) {
	if (typeof rawVal !== 'string') return rawVal;
	try {
		let decoded = decodeURIComponent(rawVal);
		if (decoded.includes('%0A') || decoded.includes('%0a')) {
			decoded = decoded.replace(/%0a/gi, '\n');
		}
		return decoded;
	} catch (e) {
		return rawVal.replace(/%250A/gi, '\n').replace(/%0A/gi, '\n');
	}
}

/**
 * パラメータキーとストレージキーの共通マッピング
 */
const PARAM_MAP = [
	{ key: 't',   storeKey: 'TITLE_MSG' },
	{ key: 's',   storeKey: 'START_MSG' },
	{ key: 'm',   storeKey: 'INPUT_MSG' },
	{ key: 'ime', storeKey: 'IME' },
	{ key: 'rnd', storeKey: 'RANDOM' },
	{ key: 'w',   storeKey: 'WIDTH' },
	{ key: 'txt', storeKey: 'TXTDATA' },
];

/**
 * フォーム要素に設定を適用する共通関数
 */
function applyConfigToForm(getConfigValue) {
	const groups = document.querySelectorAll('.setval-group');

	groups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input, .custom-textarea');
		if (!btn || !input) return;

		const btnKey = btn.textContent.trim();
		const configDef = PARAM_MAP.find(item => item.key === btnKey);
		if (!configDef) return;

		const rawVal = getConfigValue(configDef);

		if (rawVal !== undefined && rawVal !== null) {
			input.value = decodeValue(rawVal);
		}
	});
}

/**
 * 【ボタン用】ローカルストレージから設定を読み込んでフォームに反映する関数
 */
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

	applyConfigToForm(def => savedConfig[def.storeKey]);
}

/**
 * 【起動時用】URLクエリ ＞ ローカルストレージ の優先順位で値をフォームに反映する関数
 */
function loadSavedOrQueryParams() {
	const storageKey = "TypingConfig";
	let savedConfig = {};

	try {
		const savedStr = localStorage.getItem(storageKey);
		if (savedStr) {
			savedConfig = JSON.parse(savedStr);
		}
	} catch (e) {
		console.error("設定データの読み込みに失敗しました", e);
	}

	applyConfigToForm(def => {
		return getIndexParam(def.key) ?? savedConfig[def.storeKey];
	});
}

// 全プルダウンを閉じる補助関数
function closeAllDropdowns(exceptDropdown = null) {
	document.querySelectorAll('.dropdown-menu.is-open').forEach(menu => {
		if (menu !== exceptDropdown) {
			menu.classList.remove('is-open');
		}
	});
}

function initData() {
	const titleInput = document.getElementById('title');
	const txtdataInput = document.getElementById('txtdata');

	if (titleInput) titleInput.value = '';
	if (txtdataInput) txtdataInput.value = '';
}

// ページ読み込み完了時に実行
window.addEventListener('DOMContentLoaded', () => {
	loadSavedOrQueryParams();

	const dropdownGroups = document.querySelectorAll('.dropdown-group');

	dropdownGroups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input');
		const dropdown = group.querySelector('.dropdown-menu');

		if (!btn || !input || !dropdown) return;

		btn.addEventListener('click', (e) => {
			e.stopPropagation();
			const willOpen = !dropdown.classList.contains('is-open');
			closeAllDropdowns(willOpen ? dropdown : null);
			dropdown.classList.toggle('is-open', willOpen);
		});

		dropdown.addEventListener('click', (e) => {
			const item = e.target.closest('li[data-value]');
			if (!item) return;

			input.value = item.dataset.value;
			dropdown.classList.remove('is-open');
			input.focus();
		});
	});

	// 枠外クリックまたは Esc キーで全プルダウンを閉じる
	document.addEventListener('click', (e) => {
		if (!e.target.closest('.dropdown-group')) {
			closeAllDropdowns();
		}
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			closeAllDropdowns();
		}
	});
});