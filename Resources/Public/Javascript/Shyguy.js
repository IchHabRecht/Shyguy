class InsertSoftHyphenHandler {
  constructor() {
    this.btnInsertShy = document.querySelector("a[href=\"#insertSoftHyphen\"]");

    this.init();
  }

  /**
   * @return {InsertSoftHyphenHandler}
   */
  init() {
    if (this.btnInsertShy) {
      document.addEventListener("focusin", (event) => {
        if (this.isTextControl(event.target) || event.target.closest?.(".ck-editor__editable_inline")) {
          this.lastEditableElement = event.target;
        }
      });
      this.btnInsertShy.addEventListener("click", this.handleInsertShyClick.bind(this));
    }

    document.addEventListener("shown.bs.collapse", (event) => {
      this.replaceDomGlyphs(event.target);
    });

    this.replaceDomGlyphs();

    return this;
  }

  /**
   * Handle insert soft-hyphen button click
   * https://ckeditor.com/docs/ckeditor5/latest/examples/how-tos.html#how-to-get-the-editor-instance-object-from-the-dom-element
   */
  handleInsertShyClick(event) {
    event.preventDefault();

    const target = this.lastEditableElement;
    if (!target?.isConnected || !target.getClientRects().length || target.disabled || target.readOnly) {
      return;
    }

    const editor = target.closest(".ck-editor__editable_inline")?.ckeditorInstance;
    if (editor) {
      if (editor.isReadOnly) {
        return;
      }
      editor.editing.view.focus();
    } else {
      target.focus();
    }

    let activeElement = document.activeElement;
    if (this.isTextControl(activeElement)) {
      if (activeElement.readOnly || activeElement.disabled) {
        return;
      }
      let activeElementRange = this.getCaretPosition(activeElement);

      activeElement.value = this.replaceRange(activeElement.value, activeElementRange["start"], activeElementRange["end"], "↵");
      activeElement.dispatchEvent(new Event("change", {"bubbles": true}));
      activeElement.dispatchEvent(new Event("keyup", {"bubbles": true}));
    } else {
      const domEditableElement = activeElement?.closest(".ck-editor__editable_inline");
      if (!domEditableElement || !Object.hasOwn(domEditableElement, 'ckeditorInstance')) {
        return;
      }
      const editorInstance = domEditableElement.ckeditorInstance;
      if (Object.hasOwn(editorInstance, 'editing') && editorInstance.editing.view.document.isFocused === true) {
        editorInstance.execute("insertText", {text: "­"});
        editorInstance.editing.view.focus();
      }
    }
  }

  /**
   * Replace soft hyphens with the visible marker in form fields
   */
  replaceDomGlyphs(root = document) {
    const elements = root.querySelectorAll("input, textarea[id^=\"formengine-textarea-\"]");
    elements.forEach((element) => {
      if (!this.isTextControl(element)) {
        return;
      }
      const value = element.value.replace(/(&shy;|\u00AD)/gi, "↵");
      if (element.value !== value) {
        element.value = value;
      }
    });
  }

  /**
   * Get caret position
   */
  getCaretPosition(ctrl) {
    return {
      "start": ctrl.selectionStart,
      "end": ctrl.selectionEnd
    };
  }

  isTextControl(element) {
    return element instanceof HTMLTextAreaElement
      || (element instanceof HTMLInputElement
        && ["text", "search", "tel", "url"].includes(element.type));
  }

  /**
   * @return {InsertSoftHyphenHandler}
   */
  replaceRange(s, start, end, substitute) {
    return s.substring(0, start) + substitute + s.substring(end);
  }
}

export default new InsertSoftHyphenHandler();
