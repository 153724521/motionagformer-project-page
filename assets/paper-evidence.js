(() => {
  'use strict';
  const root = document.getElementById('paper-evidence');
  const find = selector => root.querySelector(selector);

  function bindChoices(selector, onChange) {
    const buttons = root.querySelectorAll(selector);
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      onChange(button);
    }));
  }
  bindChoices('.pe-modes button', button => {
    root.querySelectorAll('.pe-panel').forEach(panel => {
      panel.hidden = panel.id !== button.getAttribute('aria-controls');
    });
  });

  // Original image grids from arXiv:2310.16288, p. 13. Each viewBox selects
  // one published pose. Keep the prediction and reference skeleton together.
  const sequences = {
    example: {
      file: 'h36m-fig9.png', width: 1084, height: 653,
      x: [50, 295, 541, 789, 1036], y: [66, 236, 407, 576],
      notes: {
        1: 'Compare the red ankle in the first three frames. Both models follow the forward bend, but the foot positions differ.',
        2: 'Look at the first three frames. Model B follows the forward bend while PoseFormerV2 predicts a more upright torso.',
        3: 'Both models follow the bend closely. Look at the red wrist in the first frame and again as the person stands up.'
      }
    },
    failure: {
      file: 'h36m-fig10.jpg', width: 1137, height: 665,
      x: [57, 303, 548, 794, 1040], y: [69, 240, 411, 581],
      note: 'Follow the legs in the final two frames. The colored bones separate from the gray reference. All four models in Figure 10 struggle with this sequence.'
    }
  };
  const model = find('#pe-model');
  let current = sequences.example;
  function showSequence() {
    const film = find('#pe-film');
    const baseline = model.selectedOptions[0].text;
    const { file, width, height, x, y } = current;
    film.setAttribute('aria-label', 'Five matching poses from MotionAGFormer-B and ' + baseline);
    const cells = (row, label) => {
      const poses = x.map((cx, i) => `
        <button type="button" data-pose="${i}" aria-label="Enlarge pose ${i + 1} from ${label}">
        <svg aria-hidden="true" viewBox="${cx - 68} ${y[row] - 78} 136 156">
          <image href="./assets/${file}" width="${width}" height="${height}"/>
        </svg></button>`).join('');
      return '<strong>' + label + '</strong>' + poses;
    };
    film.innerHTML = cells(0, 'MotionAGFormer-B') + cells(Number(model.value), baseline);
    find('#pe-caption').textContent = current.note || current.notes[model.value];
  }
  bindChoices('[data-case]', button => {
    current = sequences[button.dataset.case];
    showSequence();
  });
  model.addEventListener('change', showSequence);
  showSequence();

  const dialog = find('#pe-zoom');
  const previous = find('#pe-prev');
  const next = find('#pe-next');
  let frame = 0;
  function showPair(index) {
    frame = index;
    const pair = find('#pe-pair');
    pair.replaceChildren();
    root.querySelectorAll('#pe-film [data-pose="' + index + '"]').forEach((button, row) => {
      const cell = document.createElement('div');
      cell.textContent = row === 0
        ? 'MotionAGFormer-B' : model.selectedOptions[0].text;
      cell.append(button.querySelector('svg').cloneNode(true));
      pair.append(cell);
    });
    find('#pe-zoom-title').textContent = 'Pose ' + (index + 1) + ' of 5';
    previous.disabled = index === 0;
    next.disabled = index === 4;
  }
  find('#pe-film').addEventListener('click', event => {
    const button = event.target.closest('button[data-pose]');
    if (!button) return;
    showPair(Number(button.dataset.pose));
    dialog.showModal();
  });
  previous.addEventListener('click', () => showPair(frame - 1));
  next.addEventListener('click', () => showPair(frame + 1));

  // Table 8, upper half only, in published order. Store tenths of a mm
  // so subtraction, tie detection and ranking use the printed precision.
  const actions = ['Directions', 'Discussion', 'Eating', 'Greeting', 'Phone', 'Photo',
    'Posing', 'Purchases', 'Sitting', 'Sitting down', 'Smoking', 'Waiting',
    'Walking dog', 'Walking', 'Walking pair'];
  const modelB = [364,384,368,329,409,485,366,346,517,528,410,364,365,267,270];
  const references = {
    'MotionBERT':       [366,393,378,335,414,499,370,355,504,565,414,382,373,262,269],
    'MotionAGFormer-L': [368,385,359,330,411,486,380,348,490,514,403,374,363,272,272],
    'STCFormer':        [396,416,374,388,431,511,391,397,514,574,418,385,407,271,286],
    'MixSTE':           [376,409,373,397,423,499,401,398,517,550,421,398,410,279,279]
  };
  const reference = find('#pe-reference');
  const mm = n => (n / 10).toFixed(1);
  function showActions() {
    const name = reference.value;
    const rows = actions.map((action, i) => ({
      action, b: modelB[i], ref: references[name][i], delta: modelB[i] - references[name][i]
    })).sort((a, b) => a.delta - b.delta);
    const wins = rows.filter(row => row.delta < 0).length;
    const best = rows[0], last = rows[rows.length - 1];
    find('#pe-wins').textContent = 'Model B has lower error on ' + wins + ' of 15 actions.';
    find('#pe-takeaway').textContent =
      best.action + ' shows the largest gain (' + mm(-best.delta) + ' mm). ' +
      (last.delta > 0 ? name + ' leads on ' + last.action.toLowerCase() + ' by ' + mm(last.delta) + ' mm.'
        : 'Both models score ' + mm(last.b) + ' mm on ' + last.action.toLowerCase() + '.');
    // Same ±7 mm scale for all comparisons. Keep both original values visible.
    find('#pe-chart').innerHTML = `
      <div class="pe-row pe-key"><span>Action</span><span>Model B</span><span>${name === 'MotionAGFormer-L' ? 'Model L' : name}</span><span>Δ (mm)</span><span>← B lower · higher →</span></div>
      ${rows.map(({action, b, ref, delta}) => `
        <div class="pe-row ${delta < 0 ? 'pe-lower' : delta > 0 ? 'pe-higher' : ''}">
          <span>${action}</span><span>${mm(b)}</span><span>${mm(ref)}</span>
          <b>${delta > 0 ? '+' : ''}${mm(delta)}</b>
          <span class="pe-track" aria-hidden="true"><i style="width:${Math.abs(delta) * 50 / 70}%"></i></span>
        </div>`).join('')}`;
  }
  reference.addEventListener('change', showActions);
  showActions();
})();
