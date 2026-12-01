import { getSettings, saveSettings } from '../lib/store.js';

const $ = sel => document.querySelector(sel);

const fields = {
  autoTranslate: '#autoTranslate',
  translateSentence: '#translateSentence',
  useYoudao: '#useYoudao',
  useFreeDict: '#useFreeDict',
  useGoogle: '#useGoogle'
};

async function load() {
  const s = await getSettings();
  for (const key of Object.keys(fields)) $(fields[key]).checked = !!s[key];
  $('#blacklist').value = (s.blacklist || []).join('\n');
}

$('#save').addEventListener('click', async () => {
  const patch = {};
  for (const key of Object.keys(fields)) patch[key] = $(fields[key]).checked;
  patch.blacklist = $('#blacklist').value
    .split(/[\n,;]+/)
    .map(x => x.trim().toLowerCase())
    .filter(Boolean);
  await saveSettings(patch);
  const st = $('#status');
  st.classList.add('show');
  setTimeout(() => st.classList.remove('show'), 1600);
});

load();
