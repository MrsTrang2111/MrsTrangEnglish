(() => {
  const form = document.querySelector('form');
  const checklist = document.querySelector('.writing-checklist');
  if (checklist) {
    // Keep the exercise's own input and scoring handlers independent of this checklist.
    checklist.addEventListener('input', event => event.stopPropagation());
    form.addEventListener('reset', () => {
      checklist.querySelectorAll('input').forEach(box => { box.checked = false; });
    });
  }

  const replay = document.querySelector('.question-replay');
  if (!replay) return;

  const track = document.querySelector('#track');
  const status = document.querySelector('#audio-status');
  const play = document.querySelector('#play');
  let activeButton;
  let endedClip = false;
  let playRequest = 0;

  function clearSelection() {
    playRequest++;
    activeButton?.setAttribute('aria-pressed', 'false');
    activeButton = null;
    endedClip = false;
  }

  replay.addEventListener('click', async event => {
    const button = event.target.closest('button[data-start]');
    if (!button) return;

    clearSelection();
    const request = playRequest;
    activeButton = button;
    button.setAttribute('aria-pressed', 'true');
    status.textContent = '';
    track.currentTime = Number(button.dataset.start);
    try {
      await track.play();
    } catch (error) {
      if (request !== playRequest) return;
      clearSelection();
      if (error.name !== 'AbortError') status.textContent = 'Could not play this question. Please try again.';
    }
  });

  track.addEventListener('timeupdate', () => {
    if (!activeButton || track.seeking || track.currentTime < Number(activeButton.dataset.end)) return;
    track.pause();
    clearSelection();
    endedClip = true;
  });

  play.addEventListener('click', () => {
    if (endedClip) {
      track.currentTime = 0;
      endedClip = false;
    }
  }, true);
  document.querySelector('#replay').addEventListener('click', clearSelection, true);
  form.addEventListener('reset', clearSelection, true);
  track.addEventListener('ended', clearSelection);
  track.addEventListener('error', clearSelection);
})();
