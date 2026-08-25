function initCustomSelects() {
  const customSelects = document.querySelectorAll('.custom-select');

  for (let i = 0; i < customSelects.length; i++) {
    const select = customSelects[i];
    const trigger = select.querySelector('.custom-select-trigger');
    const options = select.querySelectorAll('.custom-select-option');
    const hiddenInput = select.parentElement.querySelector('input[type="hidden"]');
    const textSpan = trigger.querySelector('.custom-select-text');
    const iconSpan = trigger.querySelector('.custom-select-icon');

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();

      const openSelects = document.querySelectorAll('.custom-select.open');
      for (let j = 0; j < openSelects.length; j++) {
        if (openSelects[j] !== select) {
          openSelects[j].classList.remove('open');
        }
      }

      select.classList.toggle('open');
    });

    for (let j = 0; j < options.length; j++) {
      const option = options[j];

      option.addEventListener('click', function () {
        const value = option.getAttribute('data-value');
        const icon = option.querySelector('i');
        const text = option.textContent.trim();

        select.setAttribute('data-value', value);
        if (hiddenInput) {
          hiddenInput.value = value;
        }

        textSpan.textContent = text;
        if (icon) {
          iconSpan.innerHTML = icon.outerHTML;
        }

        for (let k = 0; k < options.length; k++) {
          options[k].classList.remove('selected');
        }

        option.classList.add('selected');
        select.classList.remove('open');
      });
    }
  }
}

function initNumberInputs() {
  const buttons = document.querySelectorAll('.number-btn');

  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];

    btn.addEventListener('click', function () {
      const wrapper = btn.parentElement;
      const input = wrapper.querySelector('input[type="number"]');

      let min = parseInt(input.getAttribute('min'));
      if (isNaN(min)) {
        min = 1;
      }

      let max = parseInt(input.getAttribute('max'));
      if (isNaN(max)) {
        max = 50;
      }

      let value = parseInt(input.value);
      if (isNaN(value)) {
        value = min;
      }

      const action = btn.getAttribute('data-action');

      if (action === 'increment' && value < max) {
        input.value = value + 1;
      } else if (action === 'decrement' && value > min) {
        input.value = value - 1;
      }
    });
  }
}

function initClickOutside() {
  document.addEventListener('click', function () {
    const openSelects = document.querySelectorAll('.custom-select.open');
    for (let i = 0; i < openSelects.length; i++) {
      openSelects[i].classList.remove('open');
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initCustomSelects();
  initNumberInputs();
  initClickOutside();
});