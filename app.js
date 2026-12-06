const searchForm = document.querySelector("#search");
const searchInput = document.querySelector("#search__input");
const dictionaryResult = document.querySelector("#dictionary-result");
const resultWord = document.querySelector("#result-word");
const resultPhonetic = document.querySelector("#result-phonetic");
const resultPlural = document.querySelector("#result-plural");
const resultSpeech = document.querySelector("#resultSpeech");
const definitionList = document.querySelector("#definition-list");
const resultError = document.querySelector("#result-error");
const playBtn = document.querySelector("#play-pronunciation");

let audioUrl = "";

async function fetchData(query) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (response.status === 404) return null; // کلمه پیدا نشد
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return data[0];
}

function showError(message) {
  dictionaryResult.hidden = false;
  resultError.hidden = false;
  resultError.textContent = message;
  [resultWord, resultPhonetic, resultSpeech, resultPlural].forEach(
    (el) => (el.textContent = "")
  );
  definitionList.replaceChildren();
  audioUrl = "";
  playBtn.hidden = true;
}

function renderWord(entry) {
  dictionaryResult.hidden = false;
  resultError.hidden = true;

  resultWord.textContent = entry.word;

  // تلفظ و فایل صوتی ممکن است داخل phonetics باشند، نه سطح بالا
  const phoneticItem = entry.phonetics.find((p) => p.text);
  resultPhonetic.textContent = entry.phonetic || phoneticItem?.text || "";
  audioUrl = entry.phonetics.find((p) => p.audio)?.audio || "";
  playBtn.hidden = !audioUrl;

  resultPlural.textContent = entry.word + "s";

  // نوع کلمه بدون تکرار
  const parts = [...new Set(entry.meanings.map((m) => m.partOfSpeech))];
  resultSpeech.textContent = parts.join(" · ");

  // دو تعریف اول اسم و فعل، هر کدام در یک li
  const definitions = entry.meanings
    .filter((m) => m.partOfSpeech === "noun" || m.partOfSpeech === "verb")
    .flatMap((m) => m.definitions.slice(0, 2))
    .map((d) => d.definition);

  definitionList.replaceChildren(
    ...definitions.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );
}

searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  try {
    const entry = await fetchData(query);
    if (!entry) {
      showError("این کلمه پیدا نشد. فقط لغت‌های انگلیسی پشتیبانی می‌شوند.");
      return;
    }
    renderWord(entry);
  } catch (err) {
    console.error(err);
    showError("خطا در ارتباط با سرور. دوباره تلاش کن.");
  }
});

playBtn.addEventListener("click", () => {
  if (audioUrl) new Audio(audioUrl).play();
});