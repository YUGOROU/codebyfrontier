/**
 * コピーボタンの共通処理。
 * button[data-copy="..."] があればその値を、無ければ同じ .codeblock 内の
 * <pre> のテキストをクリップボードへ送る。
 */
const FALLBACK_LABEL = 'コピー';
const DONE_LABEL = 'コピー済み';
const RESET_MS = 1600;

function announce(message: string): void {
  const status = document.querySelector<HTMLElement>('[data-status]');
  if (status) status.textContent = message;
}

document.addEventListener('click', async (event) => {
  const target = event.target as HTMLElement | null;
  const button = target?.closest<HTMLButtonElement>('button[data-copy]');
  if (!button) return;

  const explicit = button.dataset.copy;
  const text =
    explicit && explicit.length > 0
      ? explicit
      : (button.closest('.codeblock')?.querySelector('pre')?.textContent ?? '');

  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    button.dataset.state = 'done';
    button.textContent = DONE_LABEL;
    announce('クリップボードにコピーしました');
    window.setTimeout(() => {
      button.dataset.state = '';
      button.textContent = FALLBACK_LABEL;
    }, RESET_MS);
  } catch {
    button.dataset.state = '';
    announce('コピーできませんでした。コードを選択してコピーしてください');
  }
});
