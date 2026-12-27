function joinQuery() {
	const queryInput = document.getElementById('query');
	const groups = document.querySelectorAll('.setval-group');
	const params = [];
	const tailParams = [];

	groups.forEach(group => {
		const btn = group.querySelector('.custom-btn');
		const input = group.querySelector('.custom-input, .custom-textarea');
		if (!btn || !input) return;

		const key = btn.textContent.trim();
		const val = input.value;

		if (val !== '') {
			const normalizedVal = val.replace(/\r\n/g, '\n');
			const param = encodeURIComponent(key) + '=' + encodeURIComponent(normalizedVal);

			if (key === 'txt') {
				tailParams.push(param);
			} else {
				params.push(param);
			}
		}
	});

	const orderedParams = params.concat(tailParams);
	const fullQuery = orderedParams.join('&');

	if (queryInput) {
		queryInput.value = fullQuery;
	}
}

function parseQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput || !queryInput.value.trim()) return;

	let queryString = queryInput.value.trim();

	if (/^https?:\/\//i.test(queryString)) {
		const match = queryString.match(/[?#]/);
		queryString = match ? queryString.slice(match.index + 1) : '';
	} else {
		queryString = queryString.replace(/^[?#&]+/, '');
	}

	const paramPairs = queryString.split('&');
	const queryMap = {};

	paramPairs.forEach(pair => {
		if (!pair) return;
		const equalIndex = pair.indexOf('=');
		if (equalIndex !== -1) {
			const key = safeDecode(pair.substring(0, equalIndex));
			const val = safeDecode(pair.substring(equalIndex + 1));

			queryMap[key] = val.replace(/\r\n/g, '\n');
		} else {
			queryMap[safeDecode(pair)] = '';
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
			return unescape(str);
		}
	}
}

// URLを query にコピーして処理する関数
function URLcopyQuery() {
	const urlInput = document.getElementById('url');
	const queryInput = document.getElementById('query');

	if (!urlInput || !queryInput) return;

	const urlValue = urlInput.value.trim();
	if (!urlValue) return;

	queryInput.value = urlValue;
	decodeQuery();
	parseQuery();
}

// queryに入力されているエンコード済み文字列をデコードして、queryに書き戻す関数
function decodeQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput || !queryInput.value.trim()) return;

	let queryString = queryInput.value.trim();
	let prefix = '';

	// フルURLの場合は先頭から最初の '?' または '#' までを削除
	if (/^https?:\/\//i.test(queryString)) {
		const match = queryString.match(/[?#]/);
		if (match) {
			prefix = match[0];
			queryString = queryString.substring(match.index + 1);
		}
	} else if (queryString.startsWith('?') || queryString.startsWith('#')) {
		prefix = queryString[0];
		queryString = queryString.substring(1);
	}

	const parts = queryString.split('&');

	const decodedParts = parts.map(part => {
		const equalIndex = part.indexOf('=');
		if (equalIndex === -1) {
			return safeDecode(part);
		}

		const key = part.substring(0, equalIndex);
		const val = part.substring(equalIndex + 1);

		return key + '=' + safeDecode(val);
	});

	queryInput.value = prefix + decodedParts.join('&');
}

// query の内容を ファイル選択ダイアログを表示して保存する関数
async function saveQuery() {
	const queryInput = document.getElementById('query');
	if (!queryInput) return;

	const titleInput = document.getElementById('title');
	let defaultName = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : 'query';

	if (!defaultName.endsWith('.txt')) {
		defaultName += '.txt';
	}

	const content = queryInput.value;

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
	} catch (err) {
		alert('コピーに失敗しました');
	}
}

function openDL() {
	window.open('dl.html', '_blank');
}

function openClear() {
	window.open('clear.html', '_blank');
}

function onlyURL() {
	const urlInput = document.getElementById('url');
	const finalUrl = urlInput.value;
	window.open(finalUrl, '_blank');
}

function openURL() {
	const urlInput = document.getElementById('url');
	const queryInput = document.getElementById('query');
	const baseUrl = urlInput ? urlInput.value.trim() : '';
	const rawQuery = queryInput ? queryInput.value.trim() : '';

	if (!rawQuery) {
		window.open(baseUrl, '_blank');
		return;
	}

	const selectedChoice = document.querySelector('input[name="choice"]:checked');
	const prefix = selectedChoice ? selectedChoice.value : '?';

	// すでに ? または # で始まっている場合は二重に付けない
	const formattedQuery = /^[?#]/.test(rawQuery) ? rawQuery : prefix + rawQuery;
	const finalUrl = baseUrl + formattedQuery;

	window.open(finalUrl, '_blank');
}

// 行数をカウントして問題数(input)に設定する関数
function countLines() {
	const txtdata = document.getElementById("txtdata").value;
	const lines = txtdata.split('\n');
	const validLines = lines.filter(line => line.trim() !== "");
	document.getElementById("RANDOM").value = validLines.length;
}

// 文字列の半角換算での長さを返す関数（全角=2, 半角=1）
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

	const storageKey = "TypingConfig";

	try {
		localStorage.setItem(storageKey, JSON.stringify(configData));
	} catch (e) {
		alert("保存に失敗しました。");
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
		return decodeValue(val);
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
	let decoded = rawVal;

	for (let i = 0; i < 2; i++) {
		try {
			const next = decodeURIComponent(decoded);
			if (next === decoded) break;
			decoded = next;
		} catch (e) {
			break;
		}
	}

	return decoded.replace(/%250A/gi, '\n').replace(/%0A/gi, '\n').replace(/\r\n/g, '\n');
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
 * ローカルストレージから設定を読み込む共通関数（起動時は silent = true でアラートなし）
 */
function readSavedConfig(silent = false) {
	const storageKey = "TypingConfig";

	try {
		const savedStr = localStorage.getItem(storageKey);
		if (savedStr) {
			return JSON.parse(savedStr);
		}
		if (!silent) {
			alert("保存されたデータが見つかりません。");
		}
	} catch (e) {
		console.error("設定データの読み込みに失敗しました", e);
	}
	return null;
}

/**
 * 【ボタン用】ローカルストレージから設定を読み込んでフォームに反映する関数
 */
function loadFromLocalStorage() {
	const savedConfig = readSavedConfig(false);
	if (!savedConfig) return;

	applyConfigToForm(def => savedConfig[def.storeKey]);
}

/**
 * 【起動時用】URLに ? / # がなければ localStorage、あれば URL クエリ優先（未指定分は localStorage 補完）
 */
function loadSavedOrQueryParams() {
	const savedConfig = readSavedConfig(true) || {};

	applyConfigToForm(def => {
		return getIndexParam(def.key) ?? savedConfig[def.storeKey];
	});
}

// URL に有効な ? または # があるか判定
function hasUrlQueryOrHash() {
	return Boolean(
		(window.location.search && window.location.search.length > 1) ||
		(window.location.hash && window.location.hash.length > 1)
	);
}

// 起動時の復元処理
function initFormFromUrlOrStorage() {
	if (!hasUrlQueryOrHash()) {
		const savedConfig = readSavedConfig(true);
		if (savedConfig) {
			applyConfigToForm(def => savedConfig[def.storeKey]);
		}
		return;
	}

	loadSavedOrQueryParams();
}

// ドロップダウン初期化
function initDropdowns() {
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
}

// 全プルダウンを閉じる補助関数
function closeAllDropdowns(exceptDropdown = null) {
	document.querySelectorAll('.dropdown-menu.is-open').forEach(menu => {
		if (menu !== exceptDropdown) {
			menu.classList.remove('is-open');
		}
	});
}

function clrTITLE() {
	document.getElementById('title').value = '';
	document.getElementById('title').focus();
}

function focusURL() {
	document.getElementById('url').focus();
}

function initData() {
	document.getElementById('title').value = '';
	document.getElementById('WIDTH').value = '';
	document.getElementById('txtdata').value = '';
	document.getElementById('startMsg').value = '';
	document.getElementById('modeMsg').value = '';
	document.getElementById('imeMode').value = '';
	document.getElementById('RANDOM').value = '';
}

// ページ読み込み完了時に実行
window.addEventListener('DOMContentLoaded', () => {
	initFormFromUrlOrStorage();

	const urlCopyBtn = document.getElementById('urlCopyBtn');
	if (urlCopyBtn) {
		urlCopyBtn.addEventListener('click', URLcopyQuery);
	}

	initDropdowns();
});
