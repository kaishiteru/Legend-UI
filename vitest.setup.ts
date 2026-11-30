// jsdom does not implement the modal <dialog> API, so tests get the smallest stand-in that
// keeps the `open` attribute and the `close` event honest.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
}

if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    // Browsers queue the close event; they do not fire it inside close().
    queueMicrotask(() => this.dispatchEvent(new Event('close')));
  };
}
