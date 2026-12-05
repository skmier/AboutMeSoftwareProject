/* Automatic FAQ assistant: all visible text and answers come from locale JSON. */
(function () {
  'use strict';

  var MAX_LENGTH = 200;
  var widget;
  var launcher;
  var panel;
  var panelTitle;
  var closeButton;
  var disclaimer;
  var suggestionsTitle;
  var suggestions;
  var messages;
  var form;
  var input;
  var sendButton;
  var faq = [];

  function text(key) {
    if (!window.__i18n) return '';
    var value = window.__i18n.t(key);
    return typeof value === 'string' ? value : '';
  }

  function make(tag, className) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  }

  function normalize(value) {
    return String(value)
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function findAnswer(question) {
    var query = normalize(question);
    var queryTokens = query.split(' ').filter(function (token) { return token.length > 1; });
    var best = null;
    var bestScore = 0;

    faq.forEach(function (item) {
      var score = 0;
      var keywords = Array.isArray(item.keywords) ? item.keywords : [];
      keywords.forEach(function (keyword) {
        var normalizedKeyword = normalize(keyword);
        if (!normalizedKeyword) return;
        if (query.indexOf(normalizedKeyword) !== -1) score += 3;
        normalizedKeyword.split(' ').forEach(function (token) {
          if (token.length > 1 && queryTokens.indexOf(token) !== -1) score += 1;
        });
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });

    return bestScore > 0 && best && typeof best.answer === 'string'
      ? best.answer
      : text('chatbot.fallback');
  }

  function addMessage(role, content) {
    var message = make('div', 'chatbot__message chatbot__message--' + role);
    var paragraph = make('p');
    paragraph.textContent = content;
    message.appendChild(paragraph);
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }

  function ask(question) {
    var cleanQuestion = question.trim().slice(0, MAX_LENGTH);
    if (!cleanQuestion) {
      addMessage('bot', text('chatbot.empty'));
      input.focus();
      return;
    }
    addMessage('user', cleanQuestion);
    addMessage('bot', findAnswer(cleanQuestion));
    input.value = '';
    input.focus();
  }

  function renderSuggestions() {
    suggestions.textContent = '';
    faq.forEach(function (item) {
      if (!item || typeof item.question !== 'string') return;
      var button = make('button', 'chatbot__suggestion');
      button.type = 'button';
      button.textContent = item.question;
      button.addEventListener('click', function () { ask(item.question); });
      suggestions.appendChild(button);
    });
  }

  function renderMessages() {
    messages.textContent = '';
    addMessage('bot', text('chatbot.welcome'));
  }

  function refresh() {
    var wasOpen = panel && !panel.hidden;
    faq = window.__i18n ? window.__i18n.t('chatbot.faq') : [];
    if (!Array.isArray(faq)) faq = [];

    launcher.textContent = text('chatbot.launcher');
    launcher.setAttribute('aria-label', text('chatbot.launcher'));
    panelTitle.textContent = text('chatbot.title');
    closeButton.setAttribute('aria-label', text('chatbot.close'));
    disclaimer.textContent = text('chatbot.disclaimer');
    suggestionsTitle.textContent = text('chatbot.suggestionsTitle');
    input.setAttribute('aria-label', text('chatbot.inputLabel'));
    input.setAttribute('placeholder', text('chatbot.inputPlaceholder'));
    sendButton.textContent = text('chatbot.send');
    renderSuggestions();
    renderMessages();
    panel.hidden = !wasOpen;
  }

  function getFocusable() {
    return Array.prototype.slice.call(panel.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]'
    ));
  }

  function close() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  function open() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    input.focus();
  }

  function trapFocus(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    var focusable = getFocusable();
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function createWidget() {
    widget = make('aside', 'chatbot');

    launcher = make('button', 'chatbot__launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.addEventListener('click', function () {
      if (panel.hidden) open(); else close();
    });

    panel = make('section', 'chatbot__panel');
    panel.id = 'chatbot-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'chatbot-title');
    panel.hidden = true;
    panel.addEventListener('keydown', trapFocus);

    var header = make('div', 'chatbot__header');
    panelTitle = make('h2');
    panelTitle.id = 'chatbot-title';
    closeButton = make('button', 'chatbot__close');
    closeButton.type = 'button';
    closeButton.addEventListener('click', close);
    closeButton.setAttribute('aria-hidden', 'false');
    header.appendChild(panelTitle);
    header.appendChild(closeButton);

    disclaimer = make('p', 'chatbot__disclaimer');
    disclaimer.id = 'chatbot-disclaimer';
    panel.setAttribute('aria-describedby', 'chatbot-disclaimer');

    suggestionsTitle = make('h3', 'chatbot__suggestions-title');
    suggestions = make('div', 'chatbot__suggestions');

    messages = make('div', 'chatbot__messages');
    messages.setAttribute('role', 'log');
    messages.setAttribute('aria-live', 'polite');
    messages.setAttribute('aria-atomic', 'false');

    form = make('form', 'chatbot__form');
    input = make('input', 'chatbot__input');
    input.type = 'text';
    input.name = 'question';
    input.maxLength = MAX_LENGTH;
    input.autocomplete = 'off';
    sendButton = make('button', 'chatbot__send');
    sendButton.type = 'submit';
    form.appendChild(input);
    form.appendChild(sendButton);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ask(input.value);
    });

    panel.appendChild(header);
    panel.appendChild(disclaimer);
    panel.appendChild(suggestionsTitle);
    panel.appendChild(suggestions);
    panel.appendChild(messages);
    panel.appendChild(form);
    widget.appendChild(panel);
    widget.appendChild(launcher);
    document.body.appendChild(widget);
  }

  function init() {
    createWidget();
    document.addEventListener('i18n:applied', refresh);
    if (window.__i18n && window.__i18n.t('chatbot.launcher') !== 'chatbot.launcher') refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
