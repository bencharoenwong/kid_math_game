/**
 * Give the user a text file. Phones get the share sheet (save to Files, email,
 * AirDrop...), because home-screen apps can't always download.
 */
export async function saveFile(filename, text) {
  const file = new File([text], filename, { type: 'text/plain' });
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (isTouch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // closed the share sheet
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
